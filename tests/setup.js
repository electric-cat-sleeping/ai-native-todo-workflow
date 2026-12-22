// Keep the calendar-day contract deterministic in CI and on developer machines.
// GitHub Actions runs in UTC; the product's target audience is in UTC+8.
process.env.TZ = 'Asia/Shanghai';
