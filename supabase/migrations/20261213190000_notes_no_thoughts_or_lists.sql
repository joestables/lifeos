-- ADR-0072 1: Thought and List are no longer Types. None is open (35
-- Thoughts ticked off, 8 Thoughts and Lists deleted, 13 December); Joe asked
-- for them to go for good. Their Labels, marks, links, Alerts and history
-- go with them (each cascades from core.items); a List's lines with
-- core.list_lines, which is dropped with its functions. Not deprecated
-- first (ADR-0036): nothing reads them once the app stops, and none is in
-- use.

delete from core.items where type in ('thought', 'list');
delete from core.series where type in ('thought', 'list');

drop function core.add_list_line(uuid, uuid, jsonb);
drop function core.update_list_line(uuid, jsonb);
drop function core.remove_list_line(uuid);
drop function core.tick_list_lines(uuid[], boolean);
drop table core.list_lines;
drop function core_private.check_list_line();

-- Stage 7b's one-off move of Thoughts' Alerts.
drop function core_private.thoughts_lose_alerts();

delete from core.item_types where key in ('thought', 'list');
