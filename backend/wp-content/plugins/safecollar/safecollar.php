<?php
/**
 * Plugin Name: Safe Collar
 * Description: Core backend logic, CPTs, and GraphQL schema for SafeCollar.
 * Version: 1.0.0
 * Author: Dhananjay Kuber
 * License: GPL-2.0-or-later
 * Text Domain: safecollar
 * Requires at least: 6.0
 * Requires PHP: 8.0
 *
 * @package Safecollar
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// 1. Plugin constants
define( 'SAFECOLLAR_VERSION', '1.0.0' );
define( 'SAFECOLLAR_FILE', __FILE__ );
define( 'SAFECOLLAR_DIR', plugin_dir_path( __FILE__ ) );
define( 'SAFECOLLAR_URL', plugin_dir_url( __FILE__ ) );

// 2. Load Composer autoloader
if ( file_exists( SAFECOLLAR_DIR . 'vendor/autoload.php' ) ) {
	require_once SAFECOLLAR_DIR . 'vendor/autoload.php';
}

// 3. Boot the plugin
add_action( 'plugins_loaded', array( \Safecollar\Plugin::class, 'instance' ) );
