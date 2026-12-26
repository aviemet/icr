Rails.application.configure do
  config.good_job = {
    dequeue_query_sort: :scheduled_at,
    on_thread_error: ->(exception) { Rails.error.report(exception) },
    shutdown_timeout: 60,
    dashboard_default_locale: :en,
    enable_cron: true,
    cron: {
      payroll_approval_reminders: {
        cron: "0 8 * * *",
        class: "Payroll::SendApprovalRemindersJob"
      },
      reports_purge_expired: {
        cron: "15 3 * * *",
        class: "Reports::PurgeExpiredJob"
      },
      on_call_ensure_periods: {
        cron: "5 0 * * *",
        class: "OnCall::EnsurePeriodsJob"
      },
      payroll_ensure_periods: {
        cron: "10 0 * * *",
        class: "Payroll::EnsurePeriodsJob"
      },
      mar_ensure_doses: {
        cron: "15 * * * *",
        class: "Mar::EnsureDosesJob"
      },
      mar_monitor_doses: {
        cron: "*/5 * * * *",
        class: "Mar::MonitorDosesJob"
      },
      evv_remind_missing_clock_ins: {
        cron: "*/5 * * * *",
        class: "Evv::RemindMissingClockInsJob"
      },
      evv_remind_missing_clock_outs: {
        cron: "*/15 * * * *",
        class: "Evv::RemindMissingClockOutsJob"
      }
    }
  }
end
