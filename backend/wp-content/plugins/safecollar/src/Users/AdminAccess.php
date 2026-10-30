<?php
/**
 * Admin access restrictions.
 *
 * @package Safecollar
 */

namespace Safecollar\Users;

use Safecollar\Traits\Singleton;

/**
 * Keeps pet owners out of wp-admin and hides their admin bar.
 */
class AdminAccess {

	use Singleton;

	/**
	 * Hook into WordPress.
	 */
	protected function __construct() {
		add_action( 'admin_init', array( $this, 'redirect_from_admin' ) );
		add_filter( 'show_admin_bar', array( $this, 'show_admin_bar' ) );
	}

	/**
	 * Send pet owners back to the home page. AJAX requests are allowed.
	 */
	public function redirect_from_admin(): void {
		if ( wp_doing_ajax() || ! $this->is_pet_owner() ) {
			return;
		}

		wp_safe_redirect( home_url() );
		exit;
	}

	/**
	 * Hide the admin bar for pet owners.
	 *
	 * @param bool $show Whether to show the admin bar.
	 */
	public function show_admin_bar( $show ): bool {
		return $this->is_pet_owner() ? false : $show;
	}

	/**
	 * Whether the current user is a pet owner.
	 */
	private function is_pet_owner(): bool {
		return in_array( Roles::PET_OWNER, wp_get_current_user()->roles, true );
	}
}
