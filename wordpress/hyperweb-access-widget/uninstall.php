<?php
/** Deleting the plugin removes its settings. Turning it off keeps them. */

defined( 'WP_UNINSTALL_PLUGIN' ) || exit;

if ( is_multisite() ) {
	foreach ( get_sites( array( 'fields' => 'ids', 'number' => 0 ) ) as $hwaw_site ) {
		switch_to_blog( $hwaw_site );
		delete_option( 'hwaw_settings' );
		restore_current_blog();
	}
} else {
	delete_option( 'hwaw_settings' );
}
