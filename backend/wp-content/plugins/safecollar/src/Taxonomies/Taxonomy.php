<?php
/**
 * Base taxonomy class.
 *
 * @package Safecollar
 */

namespace Safecollar\Taxonomies;

use Safecollar\PostTypes\Pet;
use Safecollar\Traits\Singleton;

/**
 * Shared registration logic for all plugin taxonomies.
 */
abstract class Taxonomy {

	use Singleton;

	/**
	 * Hook into WordPress.
	 */
	protected function __construct() {
		add_action( 'init', array( $this, 'register_taxonomy' ) );
	}

	/**
	 * Taxonomy key, e.g. `pet_breed`.
	 */
	abstract protected function get_slug(): string;

	/**
	 * Taxonomy labels.
	 */
	abstract protected function get_labels(): array;

	/**
	 * GraphQL single and plural names, e.g. array( 'breed', 'breeds' ).
	 */
	abstract protected function get_graphql_names(): array;

	/**
	 * Post types the taxonomy is attached to.
	 */
	protected function get_object_types(): array {
		return array( Pet::SLUG );
	}

	/**
	 * Extra args to override the defaults.
	 */
	protected function get_args(): array {
		return array();
	}

	/**
	 * Register the taxonomy.
	 */
	public function register_taxonomy(): void {
		list( $single, $plural ) = $this->get_graphql_names();

		register_taxonomy(
			$this->get_slug(),
			$this->get_object_types(),
			array_merge(
				array(
					'labels'              => $this->get_labels(),
					'public'              => true,
					'hierarchical'        => true,
					'show_admin_column'   => true,
					'show_in_rest'        => true,
					'show_in_graphql'     => true,
					'graphql_single_name' => $single,
					'graphql_plural_name' => $plural,
					// Anyone who can edit pets can assign terms to them.
					'capabilities'        => array( 'assign_terms' => 'edit_pets' ),
				),
				$this->get_args()
			)
		);
	}
}
