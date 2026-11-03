<?php
/**
 * Media access for pet owners.
 *
 * @package Safecollar
 */

namespace Safecollar\Users;

use Safecollar\Traits\Singleton;

/**
 * Lets users delete images they uploaded that aren't attached to a pet yet,
 * so a failed pet save can clean up its photo.
 */
class MediaAccess {

	use Singleton;

	/**
	 * Hook into WordPress.
	 */
	protected function __construct() {
		add_filter( 'map_meta_cap', array( $this, 'allow_deleting_own_unattached_media' ), 10, 4 );
	}

	/**
	 * Map `delete_post` on an own, unattached attachment to `upload_files`.
	 *
	 * @param string[] $caps    Primitive caps required.
	 * @param string   $cap     Meta cap being checked.
	 * @param int      $user_id User ID.
	 * @param array    $args    Extra args; $args[0] is the post ID.
	 * @return string[]
	 */
	public function allow_deleting_own_unattached_media( $caps, $cap, $user_id, $args ): array {
		if ( 'delete_post' !== $cap || empty( $args[0] ) ) {
			return $caps;
		}

		$post = get_post( (int) $args[0] );

		if (
			$post
			&& 'attachment' === $post->post_type
			&& (int) $post->post_author === (int) $user_id
			&& 0 === (int) $post->post_parent
		) {
			return array( 'upload_files' );
		}

		return $caps;
	}
}
