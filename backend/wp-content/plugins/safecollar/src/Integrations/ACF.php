<?php
/**
 * ACF integration.
 *
 * @package Safecollar
 */

namespace Safecollar\Integrations;

use Safecollar\Traits\Singleton;

/**
 * Saves and loads ACF field groups as JSON in the plugin's `acf-json` folder.
 */
class ACF {

	use Singleton;

	/**
	 * Hook into ACF.
	 */
	protected function __construct() {
		add_filter( 'acf/settings/save_json', array( $this, 'save_json_path' ) );
		add_filter( 'acf/settings/load_json', array( $this, 'load_json_paths' ) );
	}

	/**
	 * Absolute path to the `acf-json` folder.
	 */
	private function get_json_path(): string {
		return SAFECOLLAR_DIR . 'acf-json';
	}

	/**
	 * Save field group JSON to the plugin folder.
	 *
	 * @return string
	 */
	public function save_json_path(): string {
		return $this->get_json_path();
	}

	/**
	 * Load field group JSON from the plugin folder.
	 *
	 * @param array $paths Existing load paths.
	 * @return array
	 */
	public function load_json_paths( array $paths ): array {
		$paths[] = $this->get_json_path();
		return $paths;
	}
}
