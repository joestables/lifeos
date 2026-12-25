-- The nightly run makes repeating Items' next ones as the service role, and
-- each Alert's time is worked out as it is made. Alerts' migration
-- (20261109225036) let only people signed in work it out, so since then the
-- run was refused every night for each series with an Alert, and they would
-- have stopped twelve weeks after they were made (ADR-0045).
grant execute on function core_private.alert_fires_at(core.alerts) to service_role;
