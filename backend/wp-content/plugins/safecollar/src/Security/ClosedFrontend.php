<?php
/**
 * No public theme pages.
 *
 * @package Safecollar
 */

namespace Safecollar\Security;

use Safecollar\Traits\Singleton;

/**
 * WordPress only serves the API here; the Next.js app is the website.
 *
 * Theme pages (home, pets, author archives, sitemaps, feeds) get a 404, since
 * nothing needs them and they'd show who owns which pet. Author URLs are built
 * from usernames, which are pet owners' emails. Staff can still see them, so
 * "View" and "Preview" in wp-admin keep working.
 *
 * REST, GraphQL, wp-admin, the login page and uploaded files don't go through
 * the theme, so they aren't affected.
 */
class ClosedFrontend {

	use Singleton;

	/**
	 * Hook into WordPress.
	 */
	protected function __construct() {
		// Before WordPress renders sitemaps and handles ?author= redirects (priority 10).
		add_action( 'template_redirect', array( $this, 'block' ), 0 );
		add_filter( 'wp_sitemaps_enabled', '__return_false' );
	}

	/**
	 * Send a 404 instead of a theme page.
	 */
	public function block(): void {
		if ( current_user_can( 'edit_others_posts' ) ) {
			return;
		}

		status_header( 404 );
		nocache_headers();
		echo 'Not Found';
		exit;
	}
}
