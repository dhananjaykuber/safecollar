<?php
/**
 * Pet GraphQL query filters and page-number pagination.
 *
 * @package Safecollar
 */

namespace Safecollar\GraphQL;

use Safecollar\PostTypes\Pet;
use Safecollar\Taxonomies\Breed;
use Safecollar\Taxonomies\Species;
use Safecollar\Taxonomies\Status;
use Safecollar\Traits\Singleton;
use WPGraphQL\Data\Connection\AbstractConnectionResolver;

/**
 * Adds `petStatus`, `species`, `breed` and `page` args to the `pets` query,
 * and a `total` count to its pageInfo.
 *
 * WPGraphQL only has cursor pagination; page numbers need an offset and a total.
 */
class PetQueries {

	use Singleton;

	/**
	 * Where arg => taxonomy.
	 */
	const TAXONOMY_ARGS = array(
		'petStatus' => Status::SLUG,
		'species'   => Species::SLUG,
		'breed'     => Breed::SLUG,
	);

	/**
	 * Hook into WPGraphQL.
	 */
	protected function __construct() {
		add_action( 'graphql_register_types', array( $this, 'register_types' ) );
		add_filter( 'graphql_post_object_connection_query_args', array( $this, 'filter_query_args' ), 10, 3 );
		add_filter( 'graphql_connection_page_info', array( $this, 'add_total' ), 10, 2 );
	}

	/**
	 * Register the where args and the `total` field.
	 */
	public function register_types(): void {
		$fields = array_fill_keys(
			array_keys( self::TAXONOMY_ARGS ),
			array(
				'type'        => 'String',
				'description' => __( 'Term slug to filter by.', 'safecollar' ),
			)
		);

		$fields['page'] = array(
			'type'        => 'Int',
			'description' => __( 'Page number, starting at 1. Page size is set by `first`.', 'safecollar' ),
		);

		register_graphql_fields( 'RootQueryToPetConnectionWhereArgs', $fields );

		register_graphql_field(
			'RootQueryToPetConnectionPageInfo',
			'total',
			array(
				'type'        => 'Int',
				'description' => __( 'Total number of pets matching the query.', 'safecollar' ),
			)
		);
	}

	/**
	 * Turn our where args into a tax_query and offset.
	 *
	 * @param array $query_args WP_Query args.
	 * @param mixed $source     Parent object of the connection.
	 * @param array $args       GraphQL args.
	 * @return array
	 */
	public function filter_query_args( $query_args, $source, $args ): array {
		if ( ! $this->is_pet_query( $query_args['post_type'] ?? '' ) ) {
			return $query_args;
		}

		$where = $args['where'] ?? array();

		// WPGraphQL passes unknown where args to WP_Query as-is; ours are handled below.
		foreach ( array_merge( array_keys( self::TAXONOMY_ARGS ), array( 'page' ) ) as $key ) {
			unset( $query_args[ $key ] );
		}

		foreach ( self::TAXONOMY_ARGS as $key => $taxonomy ) {
			if ( ! empty( $where[ $key ] ) ) {
				$query_args['tax_query'][] = array(
					'taxonomy' => $taxonomy,
					'field'    => 'slug',
					'terms'    => sanitize_title( $where[ $key ] ),
				);
			}
		}

		if ( ! empty( $where['page'] ) ) {
			$page     = max( 1, (int) $where['page'] );
			$per_page = max( 1, (int) ( $args['first'] ?? 10 ) );

			// Not `paged`: WPGraphQL fetches one extra post to detect a next page,
			// which would make `paged` skip the wrong number of posts.
			$query_args['offset'] = ( $page - 1 ) * $per_page;
		}

		// Needed for `total`.
		$query_args['no_found_rows'] = false;

		return $query_args;
	}

	/**
	 * Add the total match count to the pets pageInfo.
	 *
	 * @param array                      $page_info  pageInfo payload.
	 * @param AbstractConnectionResolver $connection Connection resolver.
	 * @return array
	 */
	public function add_total( $page_info, $connection ): array {
		$query = $connection->get_query();

		if ( $query instanceof \WP_Query && $this->is_pet_query( $query->get( 'post_type' ) ) ) {
			$page_info['total'] = (int) $query->found_posts;
		}

		return $page_info;
	}

	/**
	 * Whether a query is for pets only. WPGraphQL passes post_type as an array.
	 *
	 * @param string|string[] $post_type Query post type.
	 */
	private function is_pet_query( $post_type ): bool {
		return array( Pet::SLUG ) === (array) $post_type;
	}
}
