<?php
/**
 * Plugin Name:       Hyperweb Access Widget
 * Description:       Adds an accessibility options panel to the site. Visitors can adjust text, colour, motion and navigation. It is an aid for visitors and does not make a site WCAG or AODA compliant.
 * Version:           0.1.3
 * Requires at least: 5.5
 * Requires PHP:      7.2
 * Author:            Hyperweb Communications Inc.
 * Author URI:        https://hyperweb.ca
 * Update URI:        https://github.com/hyperweb/hyperweb-access-widget
 * Text Domain:       hyperweb-access-widget
 *
 * The panel itself is access-widget.js, the same file used on non-WordPress sites.
 * This plugin only stores settings and hands them to it. Never edit that file here.
 */

defined( 'ABSPATH' ) || exit;

// build.sh refuses to package the plugin if this differs from the engine's version.
define( 'HWAW_VERSION', '0.1.3' );
define( 'HWAW_OPTION', 'hwaw_settings' );
define( 'HWAW_FILE', __FILE__ );

require __DIR__ . '/settings.php';
// Not only in the admin: WordPress also checks for updates in the background.
require __DIR__ . '/updater.php';

if ( is_admin() ) {
	require __DIR__ . '/admin.php';
}

/** Page builders load the real page inside their editor. Keep the panel out of it. */
function hwaw_is_builder() {
	// Read-only check of the address; nothing is saved or changed.
	foreach ( array( 'elementor-preview', 'et_fb', 'fl_builder', 'bricks', 'ct_builder', 'vc_editable', 'vcv-editable', 'tve', 'breakdance_iframe' ) as $key ) {
		if ( isset( $_GET[ $key ] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
			return true;
		}
	}
	return false;
}

function hwaw_should_load() {
	$settings = hwaw_get_settings();
	$load     = $settings['enabled'] && ! hwaw_is_builder();
	if ( function_exists( 'amp_is_request' ) && amp_is_request() ) {
		$load = false;
	}
	/** Turn the panel off for certain pages: add_filter( 'hwaw_load', ... ). */
	return (bool) apply_filters( 'hwaw_load', $load );
}

add_action( 'wp_enqueue_scripts', 'hwaw_enqueue' );
function hwaw_enqueue() {
	if ( ! hwaw_should_load() ) {
		return;
	}
	/** Settings the screen doesn't offer, such as translations: add_filter( 'hwaw_config', ... ). */
	$config = apply_filters( 'hwaw_config', hwaw_engine_config( hwaw_get_settings() ) );
	// The HEX flags stop any setting from closing the script tag early.
	$json = wp_json_encode( (object) $config, JSON_HEX_TAG | JSON_HEX_AMP );
	if ( ! $json ) {
		$json = '{}';
	}
	wp_enqueue_script( 'hyperweb-access-widget', plugins_url( 'access-widget.js', __FILE__ ), array(), HWAW_VERSION, true );
	wp_add_inline_script( 'hyperweb-access-widget', 'window.AccessWidgetConfig=' . $json . ';', 'before' );
}

/** [access_widget_link label="Accessibility options"]: a button that opens the panel. */
add_shortcode( 'access_widget_link', 'hwaw_shortcode' );
function hwaw_shortcode( $atts ) {
	if ( ! hwaw_should_load() ) {
		return '';
	}
	$atts = shortcode_atts( array( 'label' => __( 'Accessibility options', 'hyperweb-access-widget' ) ), $atts, 'access_widget_link' );
	// Themes space out blocks, not bare buttons, so the wrapper keeps it in line with the text.
	return '<div><button type="button" class="access-widget-link" data-access-widget-open>' . esc_html( $atts['label'] ) . '</button></div>';
}
