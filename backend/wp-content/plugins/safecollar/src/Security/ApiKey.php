<?php
/**
 * API key for GraphQL and REST requests.
 *
 * @package Safecollar
 */

namespace Safecollar\Security;

use Safecollar\Traits\Singleton;

/**
 * Only the frontend may use the API.
 *
 * With SAFECOLLAR_API_KEY set, GraphQL and REST requests must send it in the
 * X-SafeCollar-Key header, or they get a 403. The frontend sends it from its
 * server; it never reaches the browser. Logged-in admins (wp-admin, GraphiQL)
 * don't need it. Without the constant, nothing changes (e.g. locally).
 *
 * Set it in wp-config.php: define( 'SAFECOLLAR_API_KEY', '...' );
 */
class ApiKey {

	use Singleton;

	/**
	 * Header the frontend sends the key in.
	 */
	const HEADER = 'HTTP_X_SAFECOLLAR_KEY';

	/**
	 * Hook into WordPress and WPGraphQL.
	 */
	protected function __construct() {
		if ( ! defined( 'SAFECOLLAR_API_KEY' ) || '' === (string) SAFECOLLAR_API_KEY ) {
			return;
		}

		// Runs after WPGraphQL has worked out who is logged in.
		add_action( 'graphql_process_http_request', array( $this, 'check_graphql' ) );
		add_filter( 'rest_authentication_errors', array( $this, 'check_rest' ), 99 );
	}

	/**
	 * Reject GraphQL requests without the key.
	 */
	public function check_graphql(): void {
		if ( $this->is_allowed() ) {
			return;
		}

		wp_send_json(
			array( 'errors' => array( array( 'message' => __( 'Forbidden', 'safecollar' ) ) ) ),
			403
		);
	}

	/**
	 * Reject REST requests without the key.
	 *
	 * @param \WP_Error|null|true $result Result of earlier authentication checks.
	 * @return \WP_Error|null|true
	 */
	public function check_rest( $result ) {
		if ( is_wp_error( $result ) || $this->is_allowed() ) {
			return $result;
		}

		return new \WP_Error( 'safecollar_forbidden', __( 'Forbidden', 'safecollar' ), array( 'status' => 403 ) );
	}

	/**
	 * Whether the request has the right key, or comes from a logged-in admin.
	 */
	private function is_allowed(): bool {
		if ( current_user_can( 'manage_options' ) ) {
			return true;
		}

		$key = isset( $_SERVER[ self::HEADER ] ) ? (string) wp_unslash( $_SERVER[ self::HEADER ] ) : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized

		return '' !== $key && hash_equals( (string) SAFECOLLAR_API_KEY, $key );
	}
}
