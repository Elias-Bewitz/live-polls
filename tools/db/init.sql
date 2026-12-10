-- One Postgres instance, one database + user per service (each service owns its data).
CREATE USER polls WITH PASSWORD 'polls';
CREATE DATABASE polls OWNER polls;

CREATE USER comments WITH PASSWORD 'comments';
CREATE DATABASE comments OWNER comments;
