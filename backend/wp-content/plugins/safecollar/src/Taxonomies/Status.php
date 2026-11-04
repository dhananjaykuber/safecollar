<?php
/**
 * Pet status taxonomy.
 *
 * @package Safecollar
 */

namespace Safecollar\Taxonomies;

/**
 * Registers the `pet_status` taxonomy.
 */
class Status extends Taxonomy {

	const SLUG = 'pet_status';

	const SAFE    = 'safe';
	const MISSING = 'missing';
	const FOUND   = 'found';

	/**
	 * Taxonomy key.
	 */
	protected function get_slug(): string {
		return self::SLUG;
	}

	/**
	 * Taxonomy labels.
	 */
	protected function get_labels(): array {
		return array(
			'name'          => __( 'Statuses', 'safecollar' ),
			'singular_name' => __( 'Status', 'safecollar' ),
			'all_items'     => __( 'All Statuses', 'safecollar' ),
			'edit_item'     => __( 'Edit Status', 'safecollar' ),
			'add_new_item'  => __( 'Add New Status', 'safecollar' ),
		);
	}

	/**
	 * GraphQL names.
	 */
	protected function get_graphql_names(): array {
		return array( 'petStatus', 'petStatuses' );
	}

	/**
	 * Override defaults.
	 */
	protected function get_args(): array {
		return array(
			'rewrite'      => array( 'slug' => 'pet-status' ),
			// Owners' pets are safe at home until reported missing.
			'default_term' => array(
				'name' => __( 'Safe', 'safecollar' ),
				'slug' => self::SAFE,
			),
			// Terms are fixed: nobody can add, edit or delete them, only assign.
			'capabilities' => array(
				'manage_terms' => 'do_not_allow',
				'edit_terms'   => 'do_not_allow',
				'delete_terms' => 'do_not_allow',
				'assign_terms' => 'edit_pets',
			),
		);
	}

	/**
	 * Register the taxonomy and make sure the fixed terms exist.
	 */
	public function register_taxonomy(): void {
		parent::register_taxonomy();

		// Safe: an owner's pet at home. Missing: an owner's pet that's lost.
		// Found: a stray someone found, reported by the finder.
		$terms = array(
			self::SAFE    => __( 'Safe', 'safecollar' ),
			self::MISSING => __( 'Missing', 'safecollar' ),
			self::FOUND   => __( 'Found', 'safecollar' ),
		);

		foreach ( $terms as $slug => $name ) {
			if ( ! term_exists( $slug, self::SLUG ) ) {
				wp_insert_term( $name, self::SLUG, array( 'slug' => $slug ) );
			}
		}
	}
}
