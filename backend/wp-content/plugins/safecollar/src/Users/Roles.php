<?php
/**
 * User roles and capabilities.
 *
 * @package Safecollar
 */

namespace Safecollar\Users;

use Safecollar\Traits\Singleton;

/**
 * Adds the `pet_owner` role and grants pet capabilities.
 *
 * Roles are stored in the database, so they are set up once and re-run
 * only when VERSION changes.
 */
class Roles {

	use Singleton;

	const PET_OWNER = 'pet_owner';

	/**
	 * Bump this whenever roles or capabilities change.
	 */
	const VERSION = '1';

	const OPTION = 'safecollar_roles_version';

	/**
	 * Capabilities for managing your own pets.
	 */
	const OWNER_CAPS = array(
		'edit_pets',
		'publish_pets',
		'edit_published_pets',
		'delete_pets',
		'delete_published_pets',
	);

	/**
	 * Extra capabilities for managing everyone's pets.
	 */
	const ADMIN_CAPS = array(
		'edit_others_pets',
		'delete_others_pets',
		'read_private_pets',
		'edit_private_pets',
		'delete_private_pets',
	);

	/**
	 * Hook into WordPress.
	 */
	protected function __construct() {
		add_action( 'init', array( $this, 'maybe_setup' ) );
	}

	/**
	 * Run setup if roles are missing or outdated.
	 */
	public function maybe_setup(): void {
		if ( get_option( self::OPTION ) !== self::VERSION ) {
			$this->setup();
		}
	}

	/**
	 * Create the pet owner role, grant admin caps and enable sign-ups.
	 */
	public function setup(): void {
		remove_role( self::PET_OWNER );
		add_role(
			self::PET_OWNER,
			__( 'Pet Owner', 'safecollar' ),
			array_fill_keys( array_merge( array( 'read', 'upload_files' ), self::OWNER_CAPS ), true )
		);

		foreach ( array( 'administrator', 'editor' ) as $role_name ) {
			$role = get_role( $role_name );
			if ( ! $role ) {
				continue;
			}
			foreach ( array_merge( self::OWNER_CAPS, self::ADMIN_CAPS ) as $cap ) {
				$role->add_cap( $cap );
			}
		}

		// New sign-ups become pet owners.
		update_option( 'users_can_register', 1 );
		update_option( 'default_role', self::PET_OWNER );

		update_option( self::OPTION, self::VERSION );
	}
}
