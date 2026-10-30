# SafeCollar

## Backend setup

Add a JWT secret key to `wp-config.php` (required by WPGraphQL JWT Authentication):

```php
define( 'GRAPHQL_JWT_AUTH_SECRET_KEY', 'your-long-random-string' );
```

Generate a random string at https://api.wordpress.org/secret-key/1.1/salt/.
