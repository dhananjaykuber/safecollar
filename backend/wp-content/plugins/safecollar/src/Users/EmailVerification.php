<?php
/**
 * Email verification for new sign-ups.
 *
 * @package Safecollar
 */

namespace Safecollar\Users;

use Safecollar\Traits\Singleton;

/**
 * New accounts can't log in until their owner confirms the email address.
 *
 * Signing up (WPGraphQL's registerUser) emails a link to the frontend's
 * /verify-email page, which confirms it through `verifyEmail`. Until then,
 * logins are refused and any JWT the account holds is rejected.
 * `resendVerificationEmail` sends a fresh link.
 *
 * Only accounts created by signing up are marked unverified, so existing users
 * and accounts made in wp-admin aren't affected. Needs SAFECOLLAR_FRONTEND_URL
 * for the link; without it, nothing changes (e.g. locally).
 */
class EmailVerification {

	use Singleton;

	/**
	 * User meta: set while the email is unconfirmed.
	 */
	const UNVERIFIED_META = '_safecollar_email_unverified';

	/**
	 * User meta: SHA-256 hash of the link's token, and when it expires.
	 */
	const TOKEN_META   = '_safecollar_email_token';
	const EXPIRES_META = '_safecollar_email_token_expires';

	/**
	 * How long a link works.
	 */
	const LIFETIME = DAY_IN_SECONDS;

	/**
	 * Error message the frontend recognises (GraphQL errors only carry a message).
	 */
	const UNVERIFIED_ERROR = 'email-not-verified';

	/**
	 * Hook into WordPress, WPGraphQL and WPGraphQL JWT Authentication.
	 */
	protected function __construct() {
		if ( ! defined( 'SAFECOLLAR_FRONTEND_URL' ) ) {
			return;
		}

		// Our email replaces WordPress's "set your password" one, which links
		// to the login page and would give away the secret login path.
		remove_action( 'register_new_user', 'wp_send_new_user_notifications' );
		add_action( 'register_new_user', array( $this, 'start' ) );

		// After WordPress has checked the password (priority 20), so only the
		// right password learns that the account is unconfirmed.
		add_filter( 'authenticate', array( $this, 'refuse_login' ), 30 );
		add_filter( 'graphql_jwt_auth_validate_token', array( $this, 'refuse_token' ) );

		add_action( 'graphql_register_types', array( $this, 'register_mutations' ) );
	}

	/**
	 * Mark a new sign-up unconfirmed and email the link.
	 *
	 * @param int $user_id New user's ID.
	 */
	public function start( $user_id ): void {
		update_user_meta( $user_id, self::UNVERIFIED_META, '1' );
		$this->send( (int) $user_id );
	}

	/**
	 * Whether a user still has to confirm their email.
	 *
	 * @param int $user_id User ID.
	 */
	public function is_unverified( int $user_id ): bool {
		return '1' === get_user_meta( $user_id, self::UNVERIFIED_META, true );
	}

	/**
	 * Refuse a correct login until the email is confirmed.
	 *
	 * @param \WP_User|\WP_Error|null $user Result of the earlier checks.
	 * @return \WP_User|\WP_Error|null
	 */
	public function refuse_login( $user ) {
		if ( $user instanceof \WP_User && $this->is_unverified( $user->ID ) ) {
			return new \WP_Error( self::UNVERIFIED_ERROR, self::UNVERIFIED_ERROR );
		}

		return $user;
	}

	/**
	 * Reject auth and refresh tokens of unconfirmed accounts. Signing up hands
	 * out tokens straight away, so the login check alone isn't enough.
	 *
	 * @param object|\WP_Error $token Decoded token, or an error from earlier checks.
	 * @return object|\WP_Error
	 */
	public function refuse_token( $token ) {
		if ( is_wp_error( $token ) || ! isset( $token->data->user->id ) ) {
			return $token;
		}

		if ( $this->is_unverified( (int) $token->data->user->id ) ) {
			return new \WP_Error( 'invalid-jwt', self::UNVERIFIED_ERROR );
		}

		return $token;
	}

	/**
	 * Register `verifyEmail` and `resendVerificationEmail`.
	 */
	public function register_mutations(): void {
		register_graphql_mutation(
			'verifyEmail',
			array(
				'description'         => __( 'Confirm a new account\'s email with the token from the link.', 'safecollar' ),
				'inputFields'         => array(
					'userId' => array( 'type' => array( 'non_null' => 'Int' ) ),
					'token'  => array( 'type' => array( 'non_null' => 'String' ) ),
				),
				'outputFields'        => array(
					'success' => array( 'type' => 'Boolean' ),
				),
				'mutateAndGetPayload' => fn( $input ) => array(
					'success' => $this->verify( (int) $input['userId'], (string) $input['token'] ),
				),
			)
		);

		register_graphql_mutation(
			'resendVerificationEmail',
			array(
				'description'         => __( 'Send a new confirmation link. Always succeeds, so it can\'t reveal who has an account.', 'safecollar' ),
				'inputFields'         => array(
					'email' => array( 'type' => array( 'non_null' => 'String' ) ),
				),
				'outputFields'        => array(
					'success' => array( 'type' => 'Boolean' ),
				),
				'mutateAndGetPayload' => function ( $input ) {
					$user = get_user_by( 'email', sanitize_email( (string) $input['email'] ) );

					if ( $user && $this->is_unverified( $user->ID ) ) {
						$this->send( $user->ID );
					}

					return array( 'success' => true );
				},
			)
		);
	}

	/**
	 * Confirm the email if the token matches and hasn't expired.
	 *
	 * @param int    $user_id User ID from the link.
	 * @param string $token   Token from the link.
	 */
	private function verify( int $user_id, string $token ): bool {
		if ( ! $this->is_unverified( $user_id ) ) {
			// Already confirmed (e.g. the link was opened twice): nothing to do.
			return (bool) get_userdata( $user_id );
		}

		$hash    = (string) get_user_meta( $user_id, self::TOKEN_META, true );
		$expires = (int) get_user_meta( $user_id, self::EXPIRES_META, true );

		if ( '' === $hash || $expires < time() || ! hash_equals( $hash, hash( 'sha256', $token ) ) ) {
			return false;
		}

		delete_user_meta( $user_id, self::UNVERIFIED_META );
		delete_user_meta( $user_id, self::TOKEN_META );
		delete_user_meta( $user_id, self::EXPIRES_META );

		return true;
	}

	/**
	 * Email a new link. Any earlier link stops working.
	 *
	 * @param int $user_id User ID.
	 */
	private function send( int $user_id ): void {
		$user = get_userdata( $user_id );

		if ( ! $user ) {
			return;
		}

		$token = bin2hex( random_bytes( 32 ) );

		update_user_meta( $user_id, self::TOKEN_META, hash( 'sha256', $token ) );
		update_user_meta( $user_id, self::EXPIRES_META, time() + self::LIFETIME );

		$url = add_query_arg(
			array(
				'user'  => $user_id,
				'token' => $token,
			),
			untrailingslashit( SAFECOLLAR_FRONTEND_URL ) . '/verify-email'
		);

		$lines = array(
			__( 'Welcome to SafeCollar!', 'safecollar' ),
			__( 'Confirm your email to finish creating your account. Open this link within 24 hours:', 'safecollar' ),
			$url,
			__( 'If you didn\'t sign up, ignore this email and no account will be activated.', 'safecollar' ),
		);

		wp_mail(
			$user->user_email,
			__( 'Confirm your SafeCollar account', 'safecollar' ),
			implode( "\r\n\r\n", $lines ) . "\r\n"
		);
	}
}
