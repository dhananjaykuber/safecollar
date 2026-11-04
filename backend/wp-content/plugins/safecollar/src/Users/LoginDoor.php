<?php
/**
 * Secret login address.
 *
 * @package Safecollar
 */

namespace Safecollar\Users;

use Safecollar\Traits\Singleton;

/**
 * Hides the WordPress login page behind a secret path.
 *
 * With SAFECOLLAR_LOGIN_SLUG set (e.g. 'my-door'), logged-out visitors get a
 * 404 at /wp-login.php and /wp-admin, and the login form is served at /my-door
 * instead. Without it, login works as usual (e.g. locally).
 *
 * Set it in wp-config.php: define( 'SAFECOLLAR_LOGIN_SLUG', 'my-door' );
 */
class LoginDoor {

	use Singleton;

	/**
	 * The secret path, without slashes.
	 *
	 * @var string
	 */
	private string $slug = '';

	/**
	 * What this request is for: 'door', 'blocked' or ''.
	 *
	 * @var string
	 */
	private string $request = '';

	/**
	 * Hook into WordPress.
	 */
	protected function __construct() {
		if ( ! defined( 'SAFECOLLAR_LOGIN_SLUG' ) || ( defined( 'WP_CLI' ) && WP_CLI ) ) {
			return;
		}

		$this->slug = trim( (string) SAFECOLLAR_LOGIN_SLUG, '/' );

		if ( '' === $this->slug ) {
			return;
		}

		// The plugin boots during plugins_loaded, so work out the request now,
		// and act on wp_loaded, once WordPress knows who is logged in.
		$this->request = $this->classify_request();

		if ( 'door' === $this->request ) {
			// Lets wp-login.php and other code treat this as the login page.
			$GLOBALS['pagenow'] = 'wp-login.php'; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
		}

		add_action( 'wp_loaded', array( $this, 'route' ) );

		// Links and redirects to wp-login.php point to the secret path instead.
		add_filter( 'site_url', array( $this, 'hide_login_url' ) );
		add_filter( 'network_site_url', array( $this, 'hide_login_url' ) );
		add_filter( 'wp_redirect', array( $this, 'hide_login_url' ) );

		// WordPress otherwise redirects /login and /admin to the real login page.
		remove_action( 'template_redirect', 'wp_redirect_admin_locations', 1000 );
	}

	/**
	 * Whether this request is for the secret path, a blocked login path, or neither.
	 */
	private function classify_request(): string {
		$path = (string) wp_parse_url( wp_unslash( $_SERVER['REQUEST_URI'] ?? '' ), PHP_URL_PATH ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
		$path = trim( $path, '/' );

		if ( $path === $this->slug ) {
			return 'door';
		}

		if ( 'wp-login.php' === basename( $path ) || str_starts_with( $path, 'wp-admin' ) ) {
			return 'blocked';
		}

		return '';
	}

	/**
	 * Serve the login form at the secret path, and a 404 at the real ones.
	 */
	public function route(): void {
		if ( 'door' === $this->request ) {
			require_once ABSPATH . 'wp-login.php';
			exit;
		}

		if ( 'blocked' !== $this->request || is_user_logged_in() ) {
			return;
		}

		// Background requests from the frontend or plugins keep working.
		if ( wp_doing_ajax() || 'admin-post.php' === $GLOBALS['pagenow'] ) {
			return;
		}

		status_header( 404 );
		nocache_headers();
		echo 'Not Found';
		exit;
	}

	/**
	 * Swap wp-login.php for the secret path in a URL.
	 *
	 * @param string $url URL.
	 */
	public function hide_login_url( $url ) {
		if ( ! is_string( $url ) || ! str_contains( $url, 'wp-login.php' ) ) {
			return $url;
		}

		return str_replace( 'wp-login.php', $this->slug, $url );
	}
}
