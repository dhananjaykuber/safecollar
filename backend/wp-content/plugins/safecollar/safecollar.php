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

// 1. Load Composer autoloader
$safecollar_autoloader = __DIR__ . '/vendor/autoload.php';
if ( file_exists( $safecollar_autoloader ) ) {
	require_once $safecollar_autoloader;
}

// 2. Boot the plugin
add_action( 'plugins_loaded', array( \Safecollar\Plugin::class, 'instance' ) );
