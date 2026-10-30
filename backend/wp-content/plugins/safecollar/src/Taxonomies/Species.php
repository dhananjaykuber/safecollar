<?php
/**
 * Pet species taxonomy.
 *
 * @package Safecollar
 */

namespace Safecollar\Taxonomies;

/**
 * Registers the `pet_species` taxonomy.
 */
class Species extends Taxonomy {

	const SLUG = 'pet_species';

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
			'name'          => __( 'Species', 'safecollar' ),
			'singular_name' => __( 'Species', 'safecollar' ),
			'all_items'     => __( 'All Species', 'safecollar' ),
			'edit_item'     => __( 'Edit Species', 'safecollar' ),
			'add_new_item'  => __( 'Add New Species', 'safecollar' ),
		);
	}

	/**
	 * GraphQL names. Single and plural must differ, so plural is `allSpecies`.
	 */
	protected function get_graphql_names(): array {
		return array( 'species', 'allSpecies' );
	}

	/**
	 * Override defaults.
	 */
	protected function get_args(): array {
		return array( 'rewrite' => array( 'slug' => 'species' ) );
	}
}
