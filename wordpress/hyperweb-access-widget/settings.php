<?php
/** Settings: defaults, clean-up, and translation into the engine's config. */

defined( 'ABSPATH' ) || exit;

function hwaw_defaults() {
	return array(
		'enabled'       => true,
		'organization'  => '',
		'contactEmail'  => '',
		'contactPhone'  => '',
		'contactUrl'    => '',
		'statementDate' => '',
		'statementUrl'  => '',
		'knownIssues'   => array(),
		'color'         => '#1b3a6b',
		'position'      => 'right',
		'offsetX'       => 20,
		'offsetY'       => 20,
		'size'          => 52,
		'language'      => 'auto',
		'usefulLinks'   => array(),
		'mainSelector'  => '',
		'hideFeatures'  => array(),
		'autoFixes'     => true,
		'skipLinks'     => true,
	);
}

function hwaw_get_settings() {
	$saved = get_option( HWAW_OPTION, array() );
	return array_merge( hwaw_defaults(), is_array( $saved ) ? array_intersect_key( $saved, hwaw_defaults() ) : array() );
}

/** Features a site can leave out. Keys match the engine's hideFeatures setting. */
function hwaw_features() {
	return array(
		__( 'Quick profiles', 'hyperweb-access-widget' )         => array(
			'profile_seizure'   => __( 'Seizure safe', 'hyperweb-access-widget' ),
			'profile_vision'    => __( 'Low vision', 'hyperweb-access-widget' ),
			'profile_adhd'      => __( 'ADHD focus', 'hyperweb-access-widget' ),
			'profile_cognitive' => __( 'Reading support', 'hyperweb-access-widget' ),
			'profile_keyboard'  => __( 'Keyboard use', 'hyperweb-access-widget' ),
			'profile_reader'    => __( 'Screen reader', 'hyperweb-access-widget' ),
			'profile_older'     => __( 'Older adults', 'hyperweb-access-widget' ),
		),
		__( 'Text and content', 'hyperweb-access-widget' )       => array(
			'scale'         => __( 'Page size', 'hyperweb-access-widget' ),
			'fontSize'      => __( 'Text size', 'hyperweb-access-widget' ),
			'lineHeight'    => __( 'Line height', 'hyperweb-access-widget' ),
			'letterSpacing' => __( 'Letter spacing', 'hyperweb-access-widget' ),
			'readableFont'  => __( 'Readable font', 'hyperweb-access-widget' ),
			'titles'        => __( 'Highlight titles', 'hyperweb-access-widget' ),
			'links'         => __( 'Highlight links', 'hyperweb-access-widget' ),
			'align'         => __( 'Text alignment', 'hyperweb-access-widget' ),
			'magnifier'     => __( 'Text magnifier', 'hyperweb-access-widget' ),
		),
		__( 'Colour', 'hyperweb-access-widget' )                 => array(
			'contrast'   => __( 'Contrast', 'hyperweb-access-widget' ),
			'sat'        => __( 'Saturation', 'hyperweb-access-widget' ),
			'textColor'  => __( 'Text colour', 'hyperweb-access-widget' ),
			'titleColor' => __( 'Title colour', 'hyperweb-access-widget' ),
			'bgColor'    => __( 'Background colour', 'hyperweb-access-widget' ),
		),
		__( 'Reading and navigation', 'hyperweb-access-widget' ) => array(
			'readMode'    => __( 'Reading view', 'hyperweb-access-widget' ),
			'guide'       => __( 'Reading guide', 'hyperweb-access-widget' ),
			'mask'        => __( 'Reading mask', 'hyperweb-access-widget' ),
			'stopMotion'  => __( 'Stop animations', 'hyperweb-access-widget' ),
			'mute'        => __( 'Mute sounds', 'hyperweb-access-widget' ),
			'hideImages'  => __( 'Hide images', 'hyperweb-access-widget' ),
			'hover'       => __( 'Highlight hover', 'hyperweb-access-widget' ),
			'focus'       => __( 'Highlight focus', 'hyperweb-access-widget' ),
			'cursor'      => __( 'Large cursor', 'hyperweb-access-widget' ),
			'usefulLinks' => __( 'Useful links', 'hyperweb-access-widget' ),
		),
	);
}

/** Text areas arrive as text; WordPress can also call the clean-up again with the finished list. */
function hwaw_lines( $value ) {
	return is_array( $value ) ? $value : preg_split( '/\r\n|\r|\n/', (string) $value );
}

/** Full web address or a path on this site; anything else becomes empty. */
function hwaw_url( $url ) {
	$url = is_scalar( $url ) ? trim( (string) $url ) : '';
	if ( ! preg_match( '#^(https?://|/(?!/))#i', $url ) ) {
		return '';
	}
	return esc_url_raw( $url, array( 'http', 'https' ) );
}

function hwaw_sanitize( $in ) {
	$in  = is_array( $in ) ? $in : array();
	$def = hwaw_defaults();
	$old = hwaw_get_settings();
	$out = $def;

	$text = function ( $key ) use ( $in ) {
		return isset( $in[ $key ] ) && is_scalar( $in[ $key ] ) ? sanitize_text_field( (string) $in[ $key ] ) : '';
	};
	// A bad value keeps what was saved before and says so, instead of vanishing quietly.
	$reject = function ( $key, $message ) use ( &$out, $old ) {
		$out[ $key ] = $old[ $key ];
		if ( function_exists( 'add_settings_error' ) ) {
			add_settings_error( HWAW_OPTION, 'hwaw_' . $key, $message );
		}
	};

	foreach ( array( 'enabled', 'autoFixes', 'skipLinks' ) as $key ) {
		$out[ $key ] = ! empty( $in[ $key ] );
	}

	$out['organization'] = $text( 'organization' );
	$out['contactPhone'] = $text( 'contactPhone' );
	$out['mainSelector'] = isset( $in['mainSelector'] ) && is_scalar( $in['mainSelector'] ) ? trim( preg_replace( '/[<{};\r\n]/', '', (string) $in['mainSelector'] ) ) : '';

	$email = $text( 'contactEmail' );
	if ( '' === $email || is_email( $email ) ) {
		$out['contactEmail'] = $email;
	} else {
		$reject( 'contactEmail', __( 'The contact email is not a valid address, so it was not changed.', 'hyperweb-access-widget' ) );
	}

	$date  = $text( 'statementDate' );
	$parts = array_map( 'intval', explode( '-', $date ) );
	if ( '' === $date || ( preg_match( '/^\d{4}-\d{2}-\d{2}$/', $date ) && checkdate( $parts[1], $parts[2], $parts[0] ) ) ) {
		$out['statementDate'] = $date;
	} else {
		$reject( 'statementDate', __( 'The statement date must look like 2026-12-30, so it was not changed.', 'hyperweb-access-widget' ) );
	}

	$pages = array(
		'contactUrl'   => __( 'The contact page must start with https:// or /, so it was not changed.', 'hyperweb-access-widget' ),
		'statementUrl' => __( 'The statement page must start with https:// or /, so it was not changed.', 'hyperweb-access-widget' ),
	);
	foreach ( $pages as $key => $message ) {
		$url         = $text( $key );
		$out[ $key ] = hwaw_url( $url );
		if ( '' !== $url && '' === $out[ $key ] ) {
			$reject( $key, $message );
		}
	}

	$color = sanitize_hex_color( $text( 'color' ) );
	if ( $color ) {
		$out['color'] = $color;
	} elseif ( isset( $in['color'] ) ) {
		$reject( 'color', __( 'The colour must be a hex code such as #1b3a6b, so it was not changed.', 'hyperweb-access-widget' ) );
	}

	$out['position'] = 'left' === $text( 'position' ) ? 'left' : 'right';
	$out['language'] = in_array( $text( 'language' ), array( 'en', 'fr' ), true ) ? $text( 'language' ) : 'auto';

	foreach ( array( 'offsetX' => array( 0, 300 ), 'offsetY' => array( 0, 300 ), 'size' => array( 44, 96 ) ) as $key => $range ) {
		$out[ $key ] = is_numeric( $text( $key ) ) ? max( $range[0], min( $range[1], (int) $text( $key ) ) ) : $def[ $key ];
	}

	foreach ( hwaw_lines( isset( $in['knownIssues'] ) ? $in['knownIssues'] : '' ) as $line ) {
		$line = is_scalar( $line ) ? sanitize_text_field( (string) $line ) : '';
		if ( '' !== $line ) {
			$out['knownIssues'][] = $line;
		}
	}

	$skipped = 0;
	foreach ( hwaw_lines( isset( $in['usefulLinks'] ) ? $in['usefulLinks'] : '' ) as $line ) {
		if ( ! is_array( $line ) ) {
			if ( '' === trim( (string) $line ) ) {
				continue;
			}
			$bits = explode( '|', (string) $line );
			$last = array_pop( $bits );
			$line = array( 'label' => implode( '|', $bits ), 'url' => $last );
		}
		$label = isset( $line['label'] ) ? sanitize_text_field( $line['label'] ) : '';
		$link  = isset( $line['url'] ) ? hwaw_url( $line['url'] ) : '';
		if ( '' !== $label && '' !== $link ) {
			$out['usefulLinks'][] = array( 'label' => $label, 'url' => $link );
		} else {
			$skipped++;
		}
	}
	if ( $skipped && function_exists( 'add_settings_error' ) ) {
		/* translators: %d: number of lines */
		add_settings_error( HWAW_OPTION, 'hwaw_links', sprintf( _n( '%d useful link was left out. Write each one as: Label | /page', '%d useful links were left out. Write each one as: Label | /page', $skipped, 'hyperweb-access-widget' ), $skipped ) );
	}

	$known               = array_keys( array_merge( ...array_values( hwaw_features() ) ) );
	$hide                = isset( $in['hideFeatures'] ) && is_array( $in['hideFeatures'] ) ? $in['hideFeatures'] : array();
	$out['hideFeatures'] = array_values( array_intersect( $known, $hide ) );

	return $out;
}

/** What the engine receives: only settings that differ from its own defaults. */
function hwaw_engine_config( $settings ) {
	$defaults = hwaw_defaults();
	$config   = array();
	foreach ( $settings as $key => $value ) {
		if ( 'enabled' !== $key && $value !== $defaults[ $key ] ) {
			$config[ $key ] = $value;
		}
	}
	if ( empty( $config['organization'] ) ) {
		$config['organization'] = wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES );
	}
	return $config;
}
