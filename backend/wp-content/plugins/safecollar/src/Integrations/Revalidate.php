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
	 * Frontend cache tags (frontend/lib/constants.ts). One pet's own data is
	 * tagged pet-id:<ID>.
	 */
	const LISTS_TAG  = 'pet-lists';
	const TERMS_TAG  = 'pet-terms';
	const PET_PREFIX = 'pet-id:';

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
		add_action( 'save_post_' . Pet::SLUG, array( $this, 'pet_changed' ) );
		add_action( 'deleted_post', array( $this, 'post_changed' ), 10, 2 );
		add_action( 'trashed_post', array( $this, 'post_changed' ) );
		add_action( 'untrashed_post', array( $this, 'post_changed' ) );
		add_action( 'set_object_terms', array( $this, 'terms_set' ), 10, 4 );

		foreach ( array( Species::SLUG, Breed::SLUG ) as $taxonomy ) {
			// A new species or breed: only the dropdowns change.
			add_action( "created_{$taxonomy}", array( $this, 'term_added' ) );
			// Renamed or deleted: also every pet showing its name.
			add_action( "edited_{$taxonomy}", array( $this, 'term_edited' ) );
			add_action( "delete_{$taxonomy}", array( $this, 'term_deleted' ), 10, 4 );
		}

		add_action( 'shutdown', array( $this, 'send' ) );
	}

	/**
	 * A pet changed: its own page and the lists it appears in.
	 *
	 * @param int $post_id Pet ID.
	 */
	public function pet_changed( $post_id ): void {
		$this->tags[ self::PET_PREFIX . (int) $post_id ] = true;
		$this->tags[ self::LISTS_TAG ]                   = true;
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
			$this->pet_changed( $post_id );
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
			$this->pet_changed( $object_id );
		}
	}

	/**
	 * A species or breed was added. No pet uses it yet.
	 */
	public function term_added(): void {
		$this->tags[ self::TERMS_TAG ] = true;
	}

	/**
	 * A species or breed was renamed: the dropdowns, and every pet showing it.
	 *
	 * @param int $term_id Term ID.
	 */
	public function term_edited( $term_id ): void {
		$term    = get_term( (int) $term_id );
		$pet_ids = $term instanceof \WP_Term ? get_objects_in_term( $term->term_id, $term->taxonomy ) : array();

		$this->term_changed( is_array( $pet_ids ) ? $pet_ids : array() );
	}

	/**
	 * A species or breed was deleted: the dropdowns, and every pet that had it.
	 *
	 * @param int      $term_id      Term ID.
	 * @param int      $tt_id        Term taxonomy ID.
	 * @param \WP_Term $deleted_term Deleted term.
	 * @param array    $object_ids   IDs of the posts that had the term.
	 */
	public function term_deleted( $term_id, $tt_id, $deleted_term, $object_ids ): void {
		$this->term_changed( (array) $object_ids );
	}

	/**
	 * Clear the dropdowns, the lists, and the given pets.
	 *
	 * @param array $pet_ids Pets that show the term.
	 */
	private function term_changed( array $pet_ids ): void {
		$this->tags[ self::TERMS_TAG ] = true;
		$this->tags[ self::LISTS_TAG ] = true;

		foreach ( $pet_ids as $pet_id ) {
			$this->tags[ self::PET_PREFIX . (int) $pet_id ] = true;
		}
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
