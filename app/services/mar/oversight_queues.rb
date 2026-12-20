class Mar::OversightQueues
  TABS = %w[overdue missed discrepancies prn_follow_ups low_supply].freeze
  ROW_LIMIT = 200

  def self.for(user, caseload: nil, now: Time.current)
    access = Mar::Access.new(user)
    caseload_only =
      if !access.agency_wide?
        true
      elsif caseload.nil?
        access.caseload_clients.exists?
      else
        ActiveModel::Type::Boolean.new.cast(caseload)
      end

    new(user:, caseload_only:, now:)
  end

  attr_reader :caseload_only

  def initialize(user:, caseload_only:, now: Time.current)
    @user = user
    @caseload_only = caseload_only
    @now = now
    @access = Mar::Access.new(user)
  end

  def client_scope
    @client_scope ||= caseload_only ? access.caseload_clients : Mar::Access.clients(user)
  end

  def counts
    {
      overdue: overdue.count,
      missed: missed.count,
      discrepancies: discrepancies.count,
      prn_follow_ups: prn_follow_ups.count,
      low_supply: low_supply.size,
    }
  end

  def rows(tab)
    case tab
    when "overdue" then dose_rows(overdue)
    when "missed" then dose_rows(missed)
    when "discrepancies" then discrepancy_rows
    when "prn_follow_ups" then administration_rows
    when "low_supply" then supply_rows
    else []
    end
  end

  def overdue
    Mar::Dose.overdue_at(now).where(client_id: client_scope.select(:id))
  end

  def missed
    Mar::Dose.needing_review.where(client_id: client_scope.select(:id))
  end

  def discrepancies
    Mar::CountLine.unresolved.joins(:count).where(mar_counts: { client_id: client_scope.select(:id) })
  end

  def prn_follow_ups
    Mar::Administration.awaiting_prn_follow_up_at(now).where(client_id: client_scope.select(:id))
  end

  def low_supply
    @low_supply ||= Prescription.inventory_tracked.active.where(discontinued_at: nil)
      .where(client_id: client_scope.select(:id))
      .includes(:medication, :dosage, :mar_schedules, client: :person)
      .filter_map { |prescription|
        days = Mar::SupplyForecast.days_remaining(prescription)
        next if days.nil? || days >= Setting.mar_refill_threshold_days.to_i

        [prescription, days]
      }
  end

  private

  attr_reader :user, :now, :access

  def client_payload(client)
    { id: client.id, slug: client.slug, name: client.name }
  end

  def dose_rows(relation)
    relation.includes_board.includes(client: :person).order(:due_at).limit(ROW_LIMIT).map { |dose|
      {
        kind: "dose",
        id: dose.id,
        client: client_payload(dose.client),
        medication_name: dose.prescription.medication&.name,
        dose: dose.render(:board),
      }
    }
  end

  def discrepancy_rows
    discrepancies.includes(prescription: :medication, count: [{ client: :person }, { counted_by: :person }, { witness: :person }])
      .order("mar_counts.occurred_at")
      .limit(ROW_LIMIT)
      .map { |line|
        {
          kind: "discrepancy",
          id: line.id,
          client: client_payload(line.count.client),
          medication_name: line.prescription.medication&.name,
          counted_at: line.count.occurred_at,
          counted_by_name: line.count.counted_by&.name,
          witness_name: line.count.witness&.name,
          line: line.render(:persisted),
        }
      }
  end

  def administration_rows
    prn_follow_ups.includes_board.includes(client: :person).order(:prn_follow_up_due_at).limit(ROW_LIMIT).map { |administration|
      {
        kind: "prn_follow_up",
        id: administration.id,
        client: client_payload(administration.client),
        medication_name: administration.prescription.medication&.name,
        administration: administration.render(:persisted),
      }
    }
  end

  def supply_rows
    low_supply.sort_by(&:last).first(ROW_LIMIT).map { |prescription, days|
      {
        kind: "low_supply",
        id: prescription.id,
        client: client_payload(prescription.client),
        medication_name: prescription.medication&.name,
        on_hand: prescription.on_hand.to_f,
        days_remaining: days.to_f.round(1),
      }
    }
  end
end
