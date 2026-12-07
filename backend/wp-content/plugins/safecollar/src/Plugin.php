<?php
/**
 * Main plugin class.
 *
 * @package Safecollar
 */

namespace Safecollar;

use Safecollar\Traits\Singleton;

/**
 * Boots the plugin and initializes all modules.
 */
class Plugin {

	use Singleton;

	/**
	 * Initialize plugin modules.
	 */
	protected function __construct() {
		PostTypes\Pet::instance();

		Taxonomies\Status::instance();
		Taxonomies\Breed::instance();
		Taxonomies\Species::instance();

		Integrations\ACF::instance();

		Users\Roles::instance();
		Users\AdminAccess::instance();
		Users\MediaAccess::instance();
		Users\PasswordReset::instance();
		Users\JwtSessions::instance();
		Users\LoginDoor::instance();
		Users\StaffLogin::instance();
		Users\EmailVerification::instance();
		Security\ApiKey::instance();
		Security\ClosedFrontend::instance();
		Integrations\Revalidate::instance();

		GraphQL\PetMutations::instance();
		GraphQL\PetFields::instance();
		GraphQL\PetQueries::instance();
		GraphQL\PetQrToken::instance();
	}
}
