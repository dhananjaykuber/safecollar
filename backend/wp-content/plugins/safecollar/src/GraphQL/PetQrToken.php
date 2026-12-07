<?php
/**
 * Secret QR token for each pet.
 *
 * @package Safecollar
 */

namespace Safecollar\GraphQL;

use Safecollar\PostTypes\Pet;
use Safecollar\Traits\Singleton;

/**
 * Gives every pet a random token for its collar QR code.
 *
 * The QR code links to the pet by this token, not by its ID or slug, so
 * nobody can walk through pets and read the contacts meant for finders.
 * Only the owner (or an admin) can read the token, through `qrToken`;
 * `petByQrToken` finds the pet from it.
 */
class PetQrToken {

	use Singleton;

	/**
	 * Post meta key. The leading underscore keeps it out of REST and the
	 * custom fields box.
	 */
	const META = '_safecollar_qr_token';

	/**
	 * Hook into WordPress and WPGraphQL.
	 */
	protected function __construct() {
		add_action( 'save_post_' . Pet::SLUG, array( $this, 'add_token' ) );
		add_action( 'graphql_register_types', array( $this, 'register_types' ) );
	}

	/**
	 * Give a pet a token the first time it's saved. It never changes after.
	 *
	 * @param int $post_id Pet ID.
	 */
	public function add_token( $post_id ): void {
		if ( get_post_meta( $post_id, self::META, true ) ) {
			return;
		}

		update_post_meta( $post_id, self::META, bin2hex( random_bytes( 16 ) ) );
	}

	/**
	 * Register the `qrToken` field and the `petByQrToken` query.
	 */
	public function register_types(): void {
		register_graphql_field(
			'Pet',
			'qrToken',
			array(
				'type'        => 'String',
				'description' => __( 'Secret token for the pet\'s QR code. Only its owner and admins can read it.', 'safecollar' ),
				'resolve'     => fn( $pet ) => $this->resolve_token( (int) $pet->ID ),
			)
		);

		register_graphql_field(
			'RootQuery',
			'petByQrToken',
			array(
				'type'        => 'Pet',
				'description' => __( 'The pet a QR token belongs to.', 'safecollar' ),
				'args'        => array(
					'token' => array( 'type' => array( 'non_null' => 'String' ) ),
				),
				'resolve'     => fn( $root, $args, $context ) => $this->resolve_pet( (string) $args['token'], $context ),
			)
		);
	}

	/**
	 * A pet's token, for its owner and admins only.
	 *
	 * @param int $post_id Pet ID.
	 */
	private function resolve_token( int $post_id ): ?string {
		if ( ! current_user_can( 'edit_post', $post_id ) ) {
			return null;
		}

		$token = get_post_meta( $post_id, self::META, true );

		return is_string( $token ) && '' !== $token ? $token : null;
	}

	/**
	 * Find the published pet with a token.
	 *
	 * @param string                $token   QR token.
	 * @param \WPGraphQL\AppContext $context GraphQL context.
	 * @return mixed The pet, or null.
	 */
	private function resolve_pet( string $token, $context ) {
		// Tokens are 32 hex characters; don't query for anything else.
		if ( ! preg_match( '/^[a-f0-9]{32}$/', $token ) ) {
			return null;
		}

		$ids = get_posts(
			array(
				'post_type'      => Pet::SLUG,
				'post_status'    => 'publish',
				'meta_key'       => self::META, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
				'meta_value'     => $token, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value
				'posts_per_page' => 1,
				'fields'         => 'ids',
				'no_found_rows'  => true,
			)
		);

		return $ids ? $context->get_loader( 'post' )->load_deferred( (int) $ids[0] ) : null;
	}
}
