<?php
/**
 * Password reset emails for the headless frontend.
 *
 * @package Safecollar
 */

namespace Safecollar\Users;

use Safecollar\Traits\Singleton;

/**
 * Points password reset links at the frontend instead of wp-login.php.
 *
 * Set the frontend URL in wp-config.php:
 * define( 'SAFECOLLAR_FRONTEND_URL', 'http://localhost:3000' );
 */
class PasswordReset {

	use Singleton;

	/**
	 * Hook into WordPress.
	 */
	protected function __construct() {
		// Used by both WordPress core and WPGraphQL's sendPasswordResetEmail.
		add_filter( 'retrieve_password_message', array( $this, 'message' ), 10, 4 );
	}

	/**
	 * Build the reset email with a link to the frontend's reset page.
	 *
	 * @param string   $message    Default message.
	 * @param string   $key        Password reset key.
	 * @param string   $user_login User login.
	 * @param \WP_User $user_data  User.
	 * @return string
	 */
	public function message( $message, $key, $user_login, $user_data ): string {
		if ( ! defined( 'SAFECOLLAR_FRONTEND_URL' ) ) {
			return $message;
		}

		$url = add_query_arg(
			array(
				'key'   => $key,
				'login' => rawurlencode( $user_login ),
			),
			untrailingslashit( SAFECOLLAR_FRONTEND_URL ) . '/reset-password'
		);

		$lines = array(
			__( 'Someone asked to reset the password for your SafeCollar account.', 'safecollar' ),
			/* translators: %s: account email */
			sprintf( __( 'Account: %s', 'safecollar' ), $user_data->user_email ),
			__( 'If this wasn\'t you, ignore this email and nothing will change.', 'safecollar' ),
			__( 'To choose a new password, open this link:', 'safecollar' ),
			$url,
		);

		return implode( "\r\n\r\n", $lines ) . "\r\n";
	}
}
