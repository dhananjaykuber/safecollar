<?php
/**
 * Extra pet GraphQL fields.
 *
 * @package Safecollar
 */

namespace Safecollar\GraphQL;

use Safecollar\Taxonomies\Breed;
use Safecollar\Taxonomies\Species;
use Safecollar\Taxonomies\Status;
use Safecollar\Traits\Singleton;

/**
 * Adds single-value `petStatus`, `breed` and `species` fields to the Pet type.
 */
class PetFields {

	use Singleton;

	/**
	 * GraphQL field name => taxonomy.
	 */
	const FIELDS = array(
		'petStatus' => Status::SLUG,
		'breed'     => Breed::SLUG,
		'species'   => Species::SLUG,
	);

	/**
	 * Hook into WPGraphQL.
	 */
	protected function __construct() {
		add_action( 'graphql_register_types', array( $this, 'register_fields' ) );
	}

	/**
	 * Register the fields on the Pet type.
	 */
	public function register_fields(): void {
		foreach ( self::FIELDS as $name => $taxonomy ) {
			register_graphql_field(
				'Pet',
				$name,
				array(
					'type'        => 'String',
					/* translators: %s: taxonomy name */
					'description' => sprintf( __( 'Slug of the pet\'s %s term.', 'safecollar' ), $taxonomy ),
					'resolve'     => fn( $pet ) => $this->get_term_slug( $pet->ID, $taxonomy ),
				)
			);
		}
	}

	/**
	 * Slug of the first term a post has in a taxonomy.
	 *
	 * @param int    $post_id  Post ID.
	 * @param string $taxonomy Taxonomy name.
	 */
	public function get_term_slug( int $post_id, string $taxonomy ): ?string {
		$terms = get_the_terms( $post_id, $taxonomy );
		return $terms && ! is_wp_error( $terms ) ? $terms[0]->slug : null;
	}
}
