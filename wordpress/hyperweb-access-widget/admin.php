<?php
/** Settings screen: Settings > Accessibility panel. */

defined( 'ABSPATH' ) || exit;

add_action( 'admin_init', 'hwaw_register' );
function hwaw_register() {
	register_setting( 'hwaw', HWAW_OPTION, array( 'type' => 'array', 'sanitize_callback' => 'hwaw_sanitize' ) );
}

add_action( 'admin_menu', 'hwaw_menu' );
function hwaw_menu() {
	add_options_page( __( 'Accessibility panel', 'hyperweb-access-widget' ), __( 'Accessibility panel', 'hyperweb-access-widget' ), 'manage_options', 'hyperweb-access-widget', 'hwaw_page' );
}

add_filter( 'plugin_action_links_hyperweb-access-widget/hyperweb-access-widget.php', 'hwaw_action_link' );
function hwaw_action_link( $links ) {
	array_unshift( $links, '<a href="' . esc_url( admin_url( 'options-general.php?page=hyperweb-access-widget' ) ) . '">' . esc_html__( 'Settings', 'hyperweb-access-widget' ) . '</a>' );
	return $links;
}

/** Other accessibility overlays that are switched on. Two at once conflict. */
function hwaw_other_overlays() {
	$active = (array) get_option( 'active_plugins', array() );
	if ( is_multisite() ) {
		$active = array_merge( $active, array_keys( (array) get_site_option( 'active_sitewide_plugins', array() ) ) );
	}
	$found = array();
	foreach ( $active as $plugin ) {
		if ( preg_match( '#^[^/]*(accessibe|userway|equalweb|audioeye|pojo-accessibility|wp-accessibility-helper|accessibility-onetap)[^/]*/#i', $plugin, $m ) ) {
			$found[] = $m[1];
		}
	}
	return $found;
}

function hwaw_field( $key, $label, $value, $type = 'text', $help = '', $attrs = '' ) {
	$id = 'hwaw-' . $key;
	echo '<tr><th scope="row"><label for="' . esc_attr( $id ) . '">' . esc_html( $label ) . '</label></th><td>';
	$common = ' id="' . esc_attr( $id ) . '" name="' . esc_attr( HWAW_OPTION . '[' . $key . ']' ) . '"' . ( $help ? ' aria-describedby="' . esc_attr( $id ) . '-help"' : '' );
	if ( 'textarea' === $type ) {
		echo '<textarea class="large-text" rows="4"' . $common . '>' . esc_textarea( $value ) . '</textarea>'; // phpcs:ignore WordPress.Security.EscapeOutput
	} elseif ( is_array( $type ) ) {
		echo '<select' . $common . '>'; // phpcs:ignore WordPress.Security.EscapeOutput
		foreach ( $type as $option => $name ) {
			echo '<option value="' . esc_attr( $option ) . '"' . selected( $value, $option, false ) . '>' . esc_html( $name ) . '</option>';
		}
		echo '</select>';
	} else {
		// $attrs is only ever fixed text written in this file.
		echo '<input type="' . esc_attr( $type ) . '" value="' . esc_attr( $value ) . '"' . $common . ( in_array( $type, array( 'number', 'color', 'date' ), true ) ? '' : ' class="regular-text"' ) . ' ' . $attrs . '>'; // phpcs:ignore WordPress.Security.EscapeOutput
	}
	if ( $help ) {
		echo '<p class="description" id="' . esc_attr( $id ) . '-help">' . esc_html( $help ) . '</p>';
	}
	echo '</td></tr>';
}

function hwaw_check( $key, $value, $on, $label ) {
	echo '<label style="display:inline-block;min-width:13em;margin:0 1em .5em 0"><input type="checkbox" name="' . esc_attr( HWAW_OPTION . '[' . $key . ']' ) . '" value="' . esc_attr( $value ) . '"' . checked( $on, true, false ) . '> ' . esc_html( $label ) . '</label> ';
}

function hwaw_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$s     = hwaw_get_settings();
	$links = array();
	foreach ( $s['usefulLinks'] as $link ) {
		$links[] = $link['label'] . ' | ' . $link['url'];
	}
	echo '<div class="wrap"><h1>' . esc_html__( 'Accessibility panel', 'hyperweb-access-widget' ) . '</h1>';
	echo '<p>' . esc_html__( 'Adds a button that lets visitors adjust text, colour, motion and navigation. Their choices stay in their own browser. The panel does not make this site WCAG or AODA compliant; the site itself still has to meet the standard.', 'hyperweb-access-widget' ) . '</p>';

	$others = hwaw_other_overlays();
	if ( $others ) {
		/* translators: %s: plugin names */
		echo '<div class="notice notice-warning inline"><p>' . esc_html( sprintf( __( 'Another accessibility overlay is active (%s). Turn it off before using this one, because two at once conflict.', 'hyperweb-access-widget' ), implode( ', ', $others ) ) ) . '</p></div>';
	}
	if ( $s['enabled'] && '' === $s['statementUrl'] && '' === $s['contactEmail'] && '' === $s['contactPhone'] && '' === $s['contactUrl'] ) {
		echo '<div class="notice notice-warning inline"><p>' . esc_html__( 'Add a contact email, phone number or contact page. The accessibility statement asks visitors for feedback but has no way to reach you yet.', 'hyperweb-access-widget' ) . '</p></div>';
	}

	echo '<form method="post" action="options.php">';
	settings_fields( 'hwaw' );
	echo '<p>';
	hwaw_check( 'enabled', '1', $s['enabled'], __( 'Show the panel on the site', 'hyperweb-access-widget' ) );
	echo '</p>';

	echo '<h2>' . esc_html__( 'Accessibility statement', 'hyperweb-access-widget' ) . '</h2><table class="form-table" role="presentation">';
	hwaw_field( 'organization', __( 'Organization', 'hyperweb-access-widget' ), $s['organization'], 'text', __( 'Leave empty to use the site title.', 'hyperweb-access-widget' ) );
	hwaw_field( 'contactEmail', __( 'Contact email', 'hyperweb-access-widget' ), $s['contactEmail'], 'email', __( 'Shown publicly in the statement.', 'hyperweb-access-widget' ) );
	hwaw_field( 'contactPhone', __( 'Contact phone', 'hyperweb-access-widget' ), $s['contactPhone'], 'tel', __( 'Shown publicly in the statement.', 'hyperweb-access-widget' ) );
	hwaw_field( 'contactUrl', __( 'Contact page', 'hyperweb-access-widget' ), $s['contactUrl'], 'text', __( 'Linked in the statement. Example: /contact/', 'hyperweb-access-widget' ) );
	hwaw_field( 'statementDate', __( 'Last updated', 'hyperweb-access-widget' ), $s['statementDate'], 'date' );
	hwaw_field( 'knownIssues', __( 'Known issues', 'hyperweb-access-widget' ), implode( "\n", $s['knownIssues'] ), 'textarea', __( 'One per line. Listed in the statement.', 'hyperweb-access-widget' ) );
	hwaw_field( 'statementUrl', __( 'Your own statement page', 'hyperweb-access-widget' ), $s['statementUrl'], 'text', __( 'Optional. If filled in, the Statement button goes here instead of showing the built-in statement.', 'hyperweb-access-widget' ) );
	echo '</table>';

	echo '<h2>' . esc_html__( 'Button', 'hyperweb-access-widget' ) . '</h2><table class="form-table" role="presentation">';
	hwaw_field( 'color', __( 'Colour', 'hyperweb-access-widget' ), $s['color'], 'color' );
	hwaw_field( 'position', __( 'Side of the screen', 'hyperweb-access-widget' ), $s['position'], array( 'right' => __( 'Right', 'hyperweb-access-widget' ), 'left' => __( 'Left', 'hyperweb-access-widget' ) ) );
	hwaw_field( 'offsetX', __( 'Distance from the side (pixels)', 'hyperweb-access-widget' ), $s['offsetX'], 'number', '', 'min="0" max="300"' );
	hwaw_field( 'offsetY', __( 'Distance from the bottom (pixels)', 'hyperweb-access-widget' ), $s['offsetY'], 'number', __( 'Raise this if a chat bubble or cookie bar sits in the same corner.', 'hyperweb-access-widget' ), 'min="0" max="300"' );
	hwaw_field( 'size', __( 'Size (pixels)', 'hyperweb-access-widget' ), $s['size'], 'number', '', 'min="44" max="96"' );
	hwaw_field( 'language', __( 'Language', 'hyperweb-access-widget' ), $s['language'], array( 'auto' => __( 'Same as the page', 'hyperweb-access-widget' ), 'en' => 'English', 'fr' => 'Français' ) );
	echo '</table>';

	echo '<h2>' . esc_html__( 'Features to leave out', 'hyperweb-access-widget' ) . '</h2>';
	foreach ( hwaw_features() as $group => $features ) {
		echo '<fieldset style="margin:0 0 1em"><legend style="font-weight:600;margin-bottom:.5em">' . esc_html( $group ) . '</legend>';
		foreach ( $features as $key => $label ) {
			hwaw_check( 'hideFeatures][', $key, in_array( $key, $s['hideFeatures'], true ), $label );
		}
		echo '</fieldset>';
	}

	echo '<h2>' . esc_html__( 'Advanced', 'hyperweb-access-widget' ) . '</h2><p>';
	hwaw_check( 'autoFixes', '1', $s['autoFixes'], __( 'Fill in missing button names and field labels when the answer is already on the page', 'hyperweb-access-widget' ) );
	echo '<br>';
	hwaw_check( 'skipLinks', '1', $s['skipLinks'], __( 'Add keyboard skip links at the top of each page', 'hyperweb-access-widget' ) );
	echo '</p><table class="form-table" role="presentation">';
	hwaw_field( 'usefulLinks', __( 'Useful links', 'hyperweb-access-widget' ), implode( "\n", $links ), 'textarea', __( 'One per line, written as: Contact | /contact. Leave empty to use the site menu.', 'hyperweb-access-widget' ) );
	hwaw_field( 'mainSelector', __( 'Main content selector', 'hyperweb-access-widget' ), $s['mainSelector'], 'text', __( 'Only needed if the theme does not mark its main content and "Skip to main content" is missing. Example: #page-content', 'hyperweb-access-widget' ) );
	echo '</table>';
	submit_button();
	echo '</form><p>' . esc_html__( 'To open the panel from a page or footer, add this shortcode:', 'hyperweb-access-widget' ) . ' <code>[access_widget_link]</code></p></div>';
}
