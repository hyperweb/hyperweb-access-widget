<?php
/**
 * Updates from the plugin's public GitHub releases, through WordPress's own update screens.
 *
 * WordPress 5.8+ asks this file about updates because of the "Update URI" line in the main
 * plugin file. Each release carries update.json (made by build.sh) and the plugin zip.
 * Nothing here installs anything: WordPress does that when someone clicks Update, or by
 * itself if automatic updates are turned on for this plugin.
 */

defined( 'ABSPATH' ) || exit;

define( 'HWAW_REPO', 'https://github.com/hyperweb/hyperweb-access-widget' );
define( 'HWAW_SLUG', 'hyperweb-access-widget' );

/** The latest release's details, or false if they can't be read or look wrong. */
function hwaw_latest_release() {
	$response = wp_safe_remote_get(
		HWAW_REPO . '/releases/latest/download/update.json',
		array(
			'timeout'             => 5,
			'limit_response_size' => 100 * KB_IN_BYTES,
			// WordPress would otherwise put the site's address here.
			'user-agent'          => 'Hyperweb-Access-Widget/' . HWAW_VERSION,
		)
	);
	if ( is_wp_error( $response ) || 200 !== wp_remote_retrieve_response_code( $response ) ) {
		return false;
	}
	$data = json_decode( wp_remote_retrieve_body( $response ), true );
	if ( ! is_array( $data ) || ! isset( $data['version'] ) || ! is_string( $data['version'] ) || ! preg_match( '/^\d+(\.\d+){1,3}$/D', $data['version'] ) ) {
		return false;
	}
	$text = function ( $key ) use ( $data ) {
		return isset( $data[ $key ] ) && is_string( $data[ $key ] ) ? sanitize_text_field( $data[ $key ] ) : '';
	};
	return array(
		'version'      => $data['version'],
		'requires'     => $text( 'requires' ),
		'requires_php' => $text( 'requires_php' ),
		'date'         => $text( 'date' ),
		'changes'      => isset( $data['changes'] ) && is_array( $data['changes'] ) ? array_filter( $data['changes'], 'is_string' ) : array(),
		// Built here, never read from the file, so it can only be a release of this repository.
		'package'      => HWAW_REPO . '/releases/download/v' . $data['version'] . '/' . HWAW_SLUG . '-' . $data['version'] . '.zip',
	);
}

// Other plugins may also update from github.com, so answer only for this one.
add_filter( 'update_plugins_github.com', 'hwaw_check_update', 10, 3 );
function hwaw_check_update( $update, $plugin_data, $plugin_file ) {
	if ( plugin_basename( HWAW_FILE ) !== $plugin_file ) {
		return $update;
	}
	$release = hwaw_latest_release();
	if ( ! $release ) {
		return $update;
	}
	return array(
		'slug'         => HWAW_SLUG,
		'version'      => $release['version'],
		'url'          => HWAW_REPO,
		'package'      => $release['package'],
		'requires'     => $release['requires'],
		'requires_php' => $release['requires_php'],
	);
}

/** Fills in the "View details" window. */
add_filter( 'plugins_api', 'hwaw_details', 10, 3 );
function hwaw_details( $result, $action, $args ) {
	if ( 'plugin_information' !== $action || ! isset( $args->slug ) || HWAW_SLUG !== $args->slug ) {
		return $result;
	}
	$release = hwaw_latest_release();
	if ( ! $release ) {
		return new WP_Error( 'hwaw_no_release', __( 'The release details could not be loaded. Please try again later.', 'hyperweb-access-widget' ) );
	}
	$changes = '';
	foreach ( $release['changes'] as $change ) {
		$changes .= '<li>' . esc_html( $change ) . '</li>';
	}
	return (object) array(
		'name'          => 'Hyperweb Access Widget',
		'slug'          => HWAW_SLUG,
		'version'       => $release['version'],
		'author'        => '<a href="https://hyperweb.ca">Hyperweb Communications Inc.</a>',
		'homepage'      => HWAW_REPO,
		'requires'      => $release['requires'],
		'requires_php'  => $release['requires_php'],
		'last_updated'  => $release['date'],
		'download_link' => $release['package'],
		'external'      => true,
		'sections'      => array(
			'changelog' => '<h4>' . esc_html( $release['version'] ) . '</h4><ul>' . $changes . '</ul>',
		),
	);
}
