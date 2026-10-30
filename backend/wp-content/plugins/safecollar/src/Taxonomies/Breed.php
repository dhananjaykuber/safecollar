<?php
/**
 * Pet breed taxonomy.
 *
 * @package Safecollar
 */

namespace Safecollar\Taxonomies;

/**
 * Registers the `pet_breed` taxonomy.
 */
class Breed extends Taxonomy {

	const SLUG = 'pet_breed';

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
			'name'          => __( 'Breeds', 'safecollar' ),
			'singular_name' => __( 'Breed', 'safecollar' ),
			'all_items'     => __( 'All Breeds', 'safecollar' ),
			'edit_item'     => __( 'Edit Breed', 'safecollar' ),
			'add_new_item'  => __( 'Add New Breed', 'safecollar' ),
		);
	}

	/**
	 * GraphQL names.
	 */
	protected function get_graphql_names(): array {
		return array( 'breed', 'breeds' );
	}

	/**
	 * Override defaults.
	 */
	protected function get_args(): array {
		return array( 'rewrite' => array( 'slug' => 'breed' ) );
	}
}
