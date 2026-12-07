<?php
/**
 * Pet GraphQL mutations.
 *
 * @package Safecollar
 */

namespace Safecollar\GraphQL;

use Safecollar\PostTypes\Pet;
use Safecollar\Traits\Singleton;

/**
 * Adds `petDetails` and `featuredImageId` inputs to createPet / updatePet.
 *
 * WPGraphQL for ACF only exposes fields for reading, so writes are handled here.
 */
class PetMutations {

	use Singleton;

	/**
	 * GraphQL input name => ACF field name.
	 */
	const FIELDS = array(
		'medicalNotes'     => 'medical_notes',
		'distinctiveMarks' => 'distinctive_marks',
		'missingSince'     => 'missing_since',
		'lastSeenLocation' => 'last_seen_location',
		'reward'           => 'reward',
		'emergencyContact' => 'emergency_contact',
		'secondaryContact' => 'secondary_contact',
	);

	/**
	 * GraphQL input name => ACF true/false field name.
	 */
	const BOOLEAN_FIELDS = array(
		'showContactsOnScan' => 'show_contacts_on_scan',
	);

	/**
	 * Hook into WPGraphQL.
	 */
	protected function __construct() {
		add_action( 'graphql_register_types', array( $this, 'register_types' ) );
		add_action( 'graphql_post_object_mutation_update_additional_data', array( $this, 'save_pet_details' ), 10, 3 );
		add_action( 'graphql_post_object_mutation_update_additional_data', array( $this, 'save_featured_image' ), 10, 3 );
	}

	/**
	 * Register `PetDetailsInput` and add the inputs to createPet / updatePet.
	 */
	public function register_types(): void {
		register_graphql_input_type(
			'PetDetailsInput',
			array(
				'description' => __( 'Pet safety and emergency details. missingSince accepts any date format, e.g. ISO 8601.', 'safecollar' ),
				'fields'      => array_merge(
					array_fill_keys( array_keys( self::FIELDS ), array( 'type' => 'String' ) ),
					array_fill_keys( array_keys( self::BOOLEAN_FIELDS ), array( 'type' => 'Boolean' ) )
				),
			)
		);

		foreach ( array( 'CreatePetInput', 'UpdatePetInput' ) as $input_type ) {
			register_graphql_field( $input_type, 'petDetails', array( 'type' => 'PetDetailsInput' ) );
			register_graphql_field(
				$input_type,
				'featuredImageId',
				array(
					'type'        => 'Int',
					'description' => __( 'Database ID of an image uploaded by the current user.', 'safecollar' ),
				)
			);
		}
	}

	/**
	 * Save `petDetails` input to ACF after a pet is created or updated.
	 *
	 * @param int           $post_id          Post ID.
	 * @param array         $input            Mutation input.
	 * @param \WP_Post_Type $post_type_object Post type being mutated.
	 */
	public function save_pet_details( $post_id, $input, $post_type_object ): void {
		if ( Pet::SLUG !== $post_type_object->name || empty( $input['petDetails'] ) ) {
			return;
		}

		foreach ( $input['petDetails'] as $name => $value ) {
			if ( isset( self::FIELDS[ $name ] ) ) {
				update_field( self::FIELDS[ $name ], $this->sanitize( $name, (string) $value ), $post_id );
			} elseif ( isset( self::BOOLEAN_FIELDS[ $name ] ) && null !== $value ) {
				update_field( self::BOOLEAN_FIELDS[ $name ], $value ? 1 : 0, $post_id );
			}
		}
	}

	/**
	 * Set the pet's featured image from `featuredImageId`.
	 *
	 * Only images the current user uploaded are accepted, so nobody can attach
	 * someone else's photo. Admins can use any image. A replaced photo is deleted.
	 *
	 * @param int           $post_id          Post ID.
	 * @param array         $input            Mutation input.
	 * @param \WP_Post_Type $post_type_object Post type being mutated.
	 */
	public function save_featured_image( $post_id, $input, $post_type_object ): void {
		if ( Pet::SLUG !== $post_type_object->name || empty( $input['featuredImageId'] ) ) {
			return;
		}

		$image_id = (int) $input['featuredImageId'];

		if ( ! wp_attachment_is_image( $image_id ) ) {
			return;
		}

		$is_own_image = (int) get_post_field( 'post_author', $image_id ) === get_current_user_id();

		if ( ! $is_own_image && ! current_user_can( 'edit_others_pets' ) ) {
			return;
		}

		$old_image_id = (int) get_post_thumbnail_id( $post_id );

		set_post_thumbnail( $post_id, $image_id );

		// Attach the image to the pet, so it no longer counts as unused (see MediaAccess).
		if ( ! wp_get_post_parent_id( $image_id ) ) {
			wp_update_post(
				array(
					'ID'          => $image_id,
					'post_parent' => $post_id,
				)
			);
		}

		// The pet's photo was replaced: delete the old one if only this pet used it.
		if ( $old_image_id && $old_image_id !== $image_id && wp_get_post_parent_id( $old_image_id ) === (int) $post_id ) {
			wp_delete_attachment( $old_image_id, true );
		}
	}

	/**
	 * Clean a value before saving. Dates are converted to the format ACF stores.
	 *
	 * @param string $name  GraphQL field name.
	 * @param string $value Raw value.
	 */
	private function sanitize( string $name, string $value ): string {
		if ( 'missingSince' === $name ) {
			$date = $value ? date_create( $value ) : false;
			return $date ? $date->format( 'Y-m-d H:i:s' ) : '';
		}

		return sanitize_textarea_field( $value );
	}
}
