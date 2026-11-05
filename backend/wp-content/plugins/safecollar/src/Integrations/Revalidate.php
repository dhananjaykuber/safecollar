<?php
/**
 * Frontend cache refresh.
 *
 * @package Safecollar
 */

namespace Safecollar\Integrations;

use Safecollar\PostTypes\Pet;
use Safecollar\Taxonomies\Breed;
use Safecollar\Taxonomies\Species;
use Safecollar\Taxonomies\Status;
use Safecollar\Traits\Singleton;

/**
 * Tells the frontend to clear its cached pet data when pets change here,
 * e.g. when a pet is edited in wp-admin.
 *
 * Changes made in one request are collected and sent once, at the end, to
 * SAFECOLLAR_FRONTEND_URL/api/revalidate with SAFECOLLAR_REVALIDATE_SECRET.
 * Without the secret, nothing is sent (e.g. locally).
 */
class Revalidate {

	use Singleton;

	/**
	 * Frontend cache tags (frontend/lib/constants.ts).
	 */
	const PETS_TAG  = 'pets';
	const TERMS_TAG = 'pet-terms';

	/**
	 * Tags to clear at the end of this request.
	 *
	 * @var array<string, true>
	 */
	private array $tags = array();

	/**
	 * Hook into WordPress.
	 */
	protected function __construct() {
		if ( ! defined( 'SAFECOLLAR_FRONTEND_URL' ) || ! defined( 'SAFECOLLAR_REVALIDATE_SECRET' ) || '' === (string) SAFECOLLAR_REVALIDATE_SECRET ) {
			return;
		}

		// Pets: saved, deleted, trashed or restored, or their status changed.
		add_action( 'save_post_' . Pet::SLUG, array( $this, 'pets_changed' ) );
		add_action( 'deleted_post', array( $this, 'post_changed' ), 10, 2 );
		add_action( 'trashed_post', array( $this, 'post_changed' ) );
		add_action( 'untrashed_post', array( $this, 'post_changed' ) );
		add_action( 'set_object_terms', array( $this, 'terms_set' ), 10, 4 );

		// Species and breeds: added, renamed or deleted.
		foreach ( array( Species::SLUG, Breed::SLUG ) as $taxonomy ) {
			add_action( "created_{$taxonomy}", array( $this, 'terms_changed' ) );
			add_action( "edited_{$taxonomy}", array( $this, 'terms_changed' ) );
			add_action( "delete_{$taxonomy}", array( $this, 'terms_changed' ) );
		}

		add_action( 'shutdown', array( $this, 'send' ) );
	}

	/**
	 * A pet was saved.
	 */
	public function pets_changed(): void {
		$this->tags[ self::PETS_TAG ] = true;
	}

	/**
	 * A post was deleted, trashed or restored; only pets matter.
	 *
	 * @param int           $post_id Post ID.
	 * @param \WP_Post|null $post    Post, when WordPress passes it.
	 */
	public function post_changed( $post_id, $post = null ): void {
		$type = $post instanceof \WP_Post ? $post->post_type : get_post_type( $post_id );

		if ( Pet::SLUG === $type ) {
			$this->pets_changed();
		}
	}

	/**
	 * A pet's status, species or breed changed.
	 *
	 * @param int    $object_id Post ID.
	 * @param array  $terms     Terms set.
	 * @param array  $tt_ids    Term taxonomy IDs.
	 * @param string $taxonomy  Taxonomy.
	 */
	public function terms_set( $object_id, $terms, $tt_ids, $taxonomy ): void {
		if ( in_array( $taxonomy, array( Status::SLUG, Species::SLUG, Breed::SLUG ), true ) ) {
			$this->pets_changed();
		}
	}

	/**
	 * A species or breed was added, renamed or deleted. Pets show their
	 * names, so both caches are cleared.
	 */
	public function terms_changed(): void {
		$this->tags[ self::TERMS_TAG ] = true;
		$this->tags[ self::PETS_TAG ]  = true;
	}

	/**
	 * Send the collected tags to the frontend, once per request.
	 */
	public function send(): void {
		if ( empty( $this->tags ) ) {
			return;
		}

		wp_remote_post(
			untrailingslashit( SAFECOLLAR_FRONTEND_URL ) . '/api/revalidate',
			array(
				'headers'  => array(
					'Content-Type'        => 'application/json',
					'X-Revalidate-Secret' => SAFECOLLAR_REVALIDATE_SECRET,
				),
				'body'     => wp_json_encode( array( 'tags' => array_keys( $this->tags ) ) ),
				// Don't make the editor wait for the frontend.
				'blocking' => false,
				'timeout'  => 2,
			)
		);

		$this->tags = array();
	}
}
