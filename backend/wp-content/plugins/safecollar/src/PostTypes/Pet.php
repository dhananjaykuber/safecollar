<?php
/**
 * Pet post type.
 *
 * @package Safecollar
 */

namespace Safecollar\PostTypes;

use Safecollar\Traits\Singleton;

/**
 * Registers the `pet` custom post type.
 */
class Pet {

	use Singleton;

	const SLUG = 'pet';

	/**
	 * Hook into WordPress.
	 */
	protected function __construct() {
		add_action( 'init', array( $this, 'register_post_type' ) );
	}

	/**
	 * Register the post type.
	 */
	public function register_post_type(): void {
		register_post_type(
			self::SLUG,
			array(
				'labels'              => array(
					'name'          => __( 'Pets', 'safecollar' ),
					'singular_name' => __( 'Pet', 'safecollar' ),
					'add_new_item'  => __( 'Add New Pet', 'safecollar' ),
					'edit_item'     => __( 'Edit Pet', 'safecollar' ),
					'all_items'     => __( 'All Pets', 'safecollar' ),
				),
				'public'              => true,
				'menu_icon'           => 'dashicons-pets',
				'supports'            => array( 'title', 'author', 'thumbnail', 'custom-fields' ),
				// Own capabilities (edit_pets, edit_others_pets, ...) so owners can manage only their pets.
				'capability_type'     => array( 'pet', 'pets' ),
				'map_meta_cap'        => true,
				'has_archive'         => false,
				'rewrite'             => array( 'slug' => 'pets' ),
				'show_in_rest'        => true,
				'show_in_graphql'     => true,
				'graphql_single_name' => 'pet',
				'graphql_plural_name' => 'pets',
			)
		);
	}
}
