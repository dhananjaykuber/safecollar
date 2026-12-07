<?php
/**
 * Staff login restriction.
 *
 * @package Safecollar
 */

namespace Safecollar\Users;

use Safecollar\Traits\Singleton;

/**
 * Admins and editors can't log in through GraphQL (the frontend's login form),
 * only through the WordPress login page, which LoginDoor hides behind a secret
 * path. So guessing their passwords needs that path first.
 *
 * The error matches a wrong password, so the form doesn't reveal staff accounts.
 */
class StaffLogin {

	use Singleton;

	/**
	 * Hook into WordPress.
	 */
	protected function __construct() {
		// After WordPress has checked the password (priority 20).
		add_filter( 'authenticate', array( $this, 'refuse_staff' ), 30 );
	}

	/**
	 * Refuse a correct staff login when it comes through GraphQL.
	 *
	 * @param \WP_User|\WP_Error|null $user Result of the earlier checks.
	 * @return \WP_User|\WP_Error|null
	 */
	public function refuse_staff( $user ) {
		if ( ! $user instanceof \WP_User || ! function_exists( 'is_graphql_http_request' ) || ! is_graphql_http_request() ) {
			return $user;
		}

		// Admins and editors can edit everyone's content; pet owners can't.
		if ( ! user_can( $user, 'edit_others_posts' ) ) {
			return $user;
		}

		return new \WP_Error( 'incorrect_password', __( 'Invalid email or password.', 'safecollar' ) );
	}
}
