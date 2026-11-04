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
		add_action( 'before_delete_post', array( $this, 'delete_photo' ), 10, 2 );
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

	/**
	 * Delete a pet's photo along with the pet.
	 *
	 * WordPress keeps attachments when their parent is deleted. Only a photo
	 * attached to this pet is removed, so shared images are left alone.
	 *
	 * @param int      $post_id Post ID.
	 * @param \WP_Post $post    Post being deleted.
	 */
	public function delete_photo( $post_id, $post ): void {
		if ( self::SLUG !== $post->post_type ) {
			return;
		}

		$image_id = (int) get_post_thumbnail_id( $post_id );

		if ( $image_id && wp_get_post_parent_id( $image_id ) === (int) $post_id ) {
			wp_delete_attachment( $image_id, true );
		}
	}
}
