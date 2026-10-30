<?php
/**
 * Reusable singleton trait.
 *
 * @package Safecollar
 */

namespace Safecollar\Traits;

trait Singleton {

	/**
	 * Instances keyed by class name, so each class using the trait gets its own.
	 *
	 * @var array<string, static>
	 */
	private static array $instances = array();

	/**
	 * Get the single instance of the calling class.
	 *
	 * @return static
	 */
	final public static function instance(): static {
		$class = static::class;

		if ( ! isset( self::$instances[ $class ] ) ) {
			self::$instances[ $class ] = new static();
		}

		return self::$instances[ $class ];
	}

	/**
	 * Prevent direct instantiation.
	 */
	protected function __construct() {}

	/**
	 * Prevent cloning.
	 */
	private function __clone() {}

	/**
	 * Prevent unserializing.
	 *
	 * @throws \Exception Always.
	 */
	public function __wakeup() {
		throw new \Exception( 'Cannot unserialize a singleton.' );
	}
}
