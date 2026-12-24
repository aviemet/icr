class Mar::Notify
  OVERDUE_RULES = {
    attendant: "mar_overdue_attendant",
    on_call: "mar_overdue_escalation",
  }.freeze

  def self.due(dose)
    publish(
      dose,
      rule: "mar_due",
      kind: "mar_due",
      severity: "info",
      dedupe_key: "mar_due_#{dose.id}",
      escalation_level: Mar::Dose::ESCALATION_LEVELS[:none],
    )
  end

  def self.overdue(dose, level)
    publish(
      dose,
      rule: OVERDUE_RULES.fetch(level),
      kind: "mar_overdue",
      severity: level == :attendant ? "warning" : "critical",
      dedupe_key: "mar_overdue_#{dose.id}_#{level}",
      escalation_level: Mar::Dose::ESCALATION_LEVELS.fetch(level),
      requires_acknowledgement: level != :attendant,
    )
  end

  def self.missed(dose)
    publish(
      dose,
      rule: "mar_missed",
      kind: "mar_missed",
      severity: "critical",
      dedupe_key: "mar_missed_#{dose.id}",
      escalation_level: dose.escalation_level,
      requires_acknowledgement: true,
    )
  end

  def self.discrepancy(line)
    client = line.count.client
    Notifications::Publish.call(
      rule: "mar_discrepancy",
      context: { client: },
      kind: "mar_discrepancy",
      severity: "critical",
      title: I18n.t("medications.notifications.discrepancy.title", client: client.name),
      body: I18n.t(
        "medications.notifications.discrepancy.body",
        medication: line.prescription.medication&.name,
        expected: format_quantity(line.expected),
        counted: format_quantity(line.counted),
      ),
      href: oversight_path("discrepancies"),
      subject: line,
      dedupe_key: "mar_discrepancy_#{line.id}",
      requires_acknowledgement: true,
    )
  end

  def self.prn_follow_up(administration)
    Notifications::Publish.call(
      rule: "mar_prn_follow_up",
      context: { client: administration.client, employee: administration.administered_by },
      kind: "mar_prn_follow_up",
      severity: "warning",
      title: I18n.t("medications.notifications.prn_follow_up.title", client: administration.client.name),
      body: I18n.t(
        "medications.notifications.prn_follow_up.body",
        medication: administration.prescription.medication&.name,
        given_at: Mar.clock(administration.occurred_at),
      ),
      href: med_pass_path(administration.client),
      subject: administration,
      dedupe_key: "mar_prn_follow_up_#{administration.id}",
    )
  end

  def self.low_supply(prescription, days_remaining)
    Notifications::Publish.call(
      rule: "mar_low_supply",
      context: { client: prescription.client },
      kind: "mar_low_supply",
      severity: "info",
      title: I18n.t("medications.notifications.low_supply.title", client: prescription.client.name),
      body: I18n.t(
        "medications.notifications.low_supply.body",
        medication: prescription.medication&.name,
        days: days_remaining.floor,
        on_hand: format_quantity(prescription.on_hand),
      ),
      href: oversight_path("low_supply"),
      subject: prescription,
      dedupe_key: "mar_low_supply_#{prescription.id}_#{prescription.mar_inventory_entries.kind_received.count}",
    )
  end

  def self.publish(dose, rule:, kind:, severity:, dedupe_key:, escalation_level:, requires_acknowledgement: false)
    type = kind.delete_prefix("mar_")
    Notifications::Publish.call(
      rule:,
      context: { client: dose.client },
      kind:,
      severity:,
      title: I18n.t("medications.notifications.#{type}.title", client: dose.client.name),
      body: I18n.t(
        "medications.notifications.#{type}.body",
        medication: dose.prescription.medication&.name,
        due_at: Mar.clock(dose.due_at),
      ),
      href: kind == "mar_missed" ? oversight_path("missed") : med_pass_path(dose.client),
      subject: dose,
      dedupe_key:,
      escalation_level:,
      requires_acknowledgement:,
    )
  end

  def self.oversight_path(tab)
    Rails.application.routes.url_helpers.mar_oversight_path(tab:)
  end

  def self.med_pass_path(client)
    Rails.application.routes.url_helpers.med_pass_path(client: client.slug)
  end

  def self.format_quantity(value)
    value.to_d.to_s("F").sub(/\.0\z/, "")
  end
end
