-- One row per landing-page view or App Store button click.
-- Only: when (unix ms), which code, view/click, and a browser bucket from the User-Agent.
-- No IP, no User-Agent string, no cookies, nothing about the person.
CREATE TABLE IF NOT EXISTS go_events (
  ts      INTEGER NOT NULL,                                   -- Date.now()
  code    TEXT    NOT NULL,                                   -- slug, e.g. fb_gym
  kind    TEXT    NOT NULL CHECK (kind IN ('view', 'click')),
  browser TEXT    NOT NULL CHECK (browser IN ('fb', 'ig', 'safari', 'other'))
);
CREATE INDEX IF NOT EXISTS go_events_code_ts ON go_events (code, ts);
