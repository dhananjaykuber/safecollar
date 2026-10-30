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
	}
}
