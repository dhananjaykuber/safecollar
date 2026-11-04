<?php
/**
 * JWT session invalidation.
 *
 * @package Safecollar
 */

namespace Safecollar\Users;

use Safecollar\Traits\Singleton;

/**
 * Makes `refreshJwtUserSecret` actually log out other devices.
 *
 * Refresh tokens carry the user's JWT secret, and the frontend changes that
 * secret when a password changes. WPGraphQL JWT Authentication only checks
 * whether the secret was revoked, not that it still matches, so old refresh
 * tokens kept working. This adds the missing comparison.
 */
class JwtSessions {

	use Singleton;

	/**
	 * User meta key where WPGraphQL JWT Authentication stores the secret.
	 */
	const SECRET_META = 'graphql_jwt_auth_secret';

	/**
	 * Hook into WPGraphQL JWT Authentication.
	 */
	protected function __construct() {
		add_filter( 'graphql_jwt_auth_validate_token', array( $this, 'reject_outdated_secret' ) );
	}

	/**
	 * Reject refresh tokens issued with an old user secret.
	 *
	 * @param object|\WP_Error $token Decoded token, or an error from earlier checks.
	 * @return object|\WP_Error
	 */
	public function reject_outdated_secret( $token ) {
		// Only refresh tokens carry the secret; auth tokens expire after minutes.
		if ( is_wp_error( $token ) || ! isset( $token->data->user->user_secret, $token->data->user->id ) ) {
			return $token;
		}

		$current = get_user_meta( (int) $token->data->user->id, self::SECRET_META, true );

		if ( ! is_string( $current ) || ! hash_equals( $current, (string) $token->data->user->user_secret ) ) {
			return new \WP_Error( 'invalid-jwt', __( 'This session has ended. Please log in again.', 'safecollar' ) );
		}

		return $token;
	}
}
