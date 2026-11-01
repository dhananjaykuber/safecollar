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
		add_action( 'set_object_terms', array( $this, 'keep_single_term' ), 10, 4 );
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
					// A pet has one term per taxonomy, so use radios instead of checkboxes.
					'meta_box_cb'         => array( $this, 'render_meta_box' ),
				),
				$this->get_args()
			)
		);
	}

	/**
	 * Render the taxonomy meta box as radio buttons.
	 *
	 * @param \WP_Post $post Post being edited.
	 */
	public function render_meta_box( \WP_Post $post ): void {
		$taxonomy = $this->get_slug();
		$terms    = get_terms(
			array(
				'taxonomy'   => $taxonomy,
				'hide_empty' => false,
			)
		);
		$current  = wp_get_object_terms( $post->ID, $taxonomy, array( 'fields' => 'ids' ) );
		$selected = is_array( $current ) ? (int) ( $current[0] ?? 0 ) : 0;
		$disabled = ! current_user_can( get_taxonomy( $taxonomy )->cap->assign_terms );

		if ( empty( $terms ) || is_wp_error( $terms ) ) {
			echo '<p>' . esc_html__( 'No terms yet.', 'safecollar' ) . '</p>';
			return;
		}

		foreach ( $terms as $term ) {
			printf(
				'<p><label><input type="radio" name="tax_input[%1$s][]" value="%2$d" %3$s %4$s /> %5$s</label></p>',
				esc_attr( $taxonomy ),
				(int) $term->term_id,
				checked( $selected, $term->term_id, false ),
				disabled( $disabled, true, false ),
				esc_html( $term->name )
			);
		}
	}

	/**
	 * Keep only one term per post, whatever saved it (admin, GraphQL, code).
	 * The term just being set wins.
	 *
	 * @param int    $object_id Post ID.
	 * @param array  $terms     Terms being set.
	 * @param array  $tt_ids    Term taxonomy IDs being set.
	 * @param string $taxonomy  Taxonomy name.
	 */
	public function keep_single_term( $object_id, $terms, $tt_ids, $taxonomy ): void {
		if ( $this->get_slug() !== $taxonomy || empty( $tt_ids ) ) {
			return;
		}

		$assigned = wp_get_object_terms( $object_id, $taxonomy, array( 'fields' => 'ids' ) );
		if ( ! is_array( $assigned ) || count( $assigned ) <= 1 ) {
			return;
		}

		$keep = get_term_by( 'term_taxonomy_id', (int) $tt_ids[0], $taxonomy );
		if ( ! $keep ) {
			return;
		}

		// Avoid re-running this hook for our own update.
		remove_action( 'set_object_terms', array( $this, 'keep_single_term' ), 10 );
		wp_set_object_terms( $object_id, array( $keep->term_id ), $taxonomy );
		add_action( 'set_object_terms', array( $this, 'keep_single_term' ), 10, 4 );
	}
}
