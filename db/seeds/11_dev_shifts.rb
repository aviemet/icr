if Rails.env.development?

  dev_password = "Complex1!"
  test_timezone = "America/Los_Angeles"
  schedule_start = Date.current.prev_month.beginning_of_month
  schedule_end = Date.current.next_month.end_of_month
  attendant_job = Employee::JobTitle.find_by(slug: "attendant")
  regular_service_type = ServiceType.find_by(slug: "regular")
  overnight_service_type = ServiceType.find_by(slug: "overnight")
  training_service_type = ServiceType.find_by(slug: "training")
  natural_support_service_type = ServiceType.find_by(slug: "natural-support")
  day_program_category = Category.type("Calendar::Event").find_by(name: "Day Program")

  coverage_slots = [
    { starts_hour: 6, ends_hour: 14, service_type: regular_service_type },
    { starts_hour: 14, ends_hour: 22, service_type: regular_service_type },
    { starts_hour: 22, ends_hour: 30, service_type: overnight_service_type },
  ]

  fulfill_client_schedule_requirements = lambda do |employee:, client:|
    Requirement::Requirement.for_client_schedule_gate(employee, client).includes_associated.each do |requirement|
      requirement.requirement_items.trainings.each do |item|
        training = item.fulfillable
        next if training.blank?

        row = Employee::EmployeesTraining.find_or_initialize_by(employee: employee, training: training)
        row.completed_at ||= Time.current
        row.save!
      end
    end
  end

  create_shift_attendant = lambda do |clients:|
    employee = FactoryBot.create(:employee, status: :employed)
    employee.assign_job_title(attendant_job)
    clients.each do |client|
      fulfill_client_schedule_requirements.call(employee: employee, client: client)
      FactoryBot.create(:clients_attendant, attendant: employee, client: client)
    end
    FactoryBot.create(:address, contact: employee.contact, category: Category.type("Contact::Address").sample)
    FactoryBot.create(:email, contact: employee.contact, category: Category.type("Contact::Email").sample)
    FactoryBot.create(:phone, contact: employee.contact, category: Category.type("Contact::Phone").sample)
    employee
  end

  create_shift = lambda do |client:, starts_at:, ends_at:, employee: nil, support_contact: nil, service_type: nil, name: nil, also_clients: []|
    event_attrs = { starts_at: starts_at, ends_at: ends_at }
    event_attrs[:name] = name if name.present?
    calendar_event = FactoryBot.create(:calendar_event, event_attrs)
    shift_attrs = { calendar_event: calendar_event, employee: employee, support_contact: support_contact }
    shift_attrs[:service_type] = service_type if service_type.present?
    FactoryBot.create(:shift, shift_attrs)
    [client, *also_clients].each { |participant| participant.calendar_events << calendar_event }
    calendar_event
  end

  create_category_event = lambda do |client:, starts_at:, ends_at:, category:|
    calendar_event = FactoryBot.create(
      :calendar_event,
      name: category.name,
      starts_at: starts_at,
      ends_at: ends_at,
      category_id: category.id,
    )
    client.calendar_events << calendar_event
    calendar_event
  end

  available_employee = lambda do |employee, fallback, starts_at, ends_at|
    probe = Shift.new(employee: employee, calendar_event: Calendar::Event.new(starts_at: starts_at, ends_at: ends_at))
    Shifts::Overlap.message_for(probe).present? ? fallback : employee
  end

  clock_at = lambda do |date, hour|
    actual_date = date + (hour / 24)
    Time.zone.local(actual_date.year, actual_date.month, actual_date.day, hour % 24, 0, 0)
  end

  open_slots_for = lambda do |client_index|
    slots = [[3, 1], [12, 0], [20, 2], [-9, 2], [-20, 1]].map do |day_offset, slot_index|
      [Date.current + day_offset + client_index, slot_index]
    end
    if client_index == 1
      open_day = Date.current + 10
      slots += [[open_day - 1, 2], [open_day, 0], [open_day, 1], [open_day, 2]]
    end
    slots
  end

  shared_slot = lambda do |day, slot_index|
    (slot_index == 1 && !day.saturday?) || (slot_index == 2 && (day.friday? || day.saturday?))
  end

  if Client.any?
    ActiveRecord::Base.transaction do
      all_clients = Client.order(:created_at).to_a
      client_indexes = all_clients.each_with_index.to_h { |client, client_index| [client.id, client_index] }
      seed_targets = all_clients.reject { |client| client.calendar_events.exists? }

      household = Household.joins(:households_clients).distinct.first
      household_members = household ? household.clients.order(:created_at).to_a : []
      household_members = [] unless household_members.size > 1 && (household_members - seed_targets).empty?
      shared_crew = household_members.any? ? Array.new(3) { create_shift_attendant.call(clients: household_members) } : []
      shared_rotation = 0
      member_open_slots = household_members.to_h { |member| [member.id, open_slots_for.call(client_indexes[member.id])] }

      seeded_attendant = User.find_by(email: "attendant@gmail.com")&.person&.employee

      seed_targets.each do |client|
        client_index = client_indexes[client.id]
        shared_lead = household_members.first
        shared_partners = household_members - [client]

        crew = if client_index.zero? && seeded_attendant.present?
                 fulfill_client_schedule_requirements.call(employee: seeded_attendant, client: client)
                 ClientsAttendant.find_or_create_by!(attendant: seeded_attendant, client: client)
                 [seeded_attendant, *Array.new(3) { create_shift_attendant.call(clients: [client]) }]
               else
                 Array.new(4) { create_shift_attendant.call(clients: [client]) }
               end
        floater = create_shift_attendant.call(clients: [client])
        natural_support = client.support_contacts.first || FactoryBot.create(:client_support_contact, client: client)
        if natural_support.contact.phones.none?
          FactoryBot.create(:phone, contact: natural_support.contact, category: Category.type("Contact::Phone").find_by(name: "Mobile"))
        end
        day_program_weekdays = client_index.even? ? [1, 2, 3, 4, 5] : [2, 4]

        open_slots = open_slots_for.call(client_index)

        rotation = 0
        (schedule_start..schedule_end).each do |day|
          program_day = day_program_category.present? && day_program_weekdays.include?(day.wday)

          coverage_slots.each_with_index do |slot, slot_index|
            employee = crew[rotation % crew.length]
            rotation += 1

            if program_day && slot_index.zero?
              create_category_event.call(
                client: client,
                category: day_program_category,
                starts_at: clock_at.call(day, 9),
                ends_at: clock_at.call(day, 14),
              )
              next if open_slots.include?([day, slot_index])

              slot_starts_at = clock_at.call(day, 6)
              slot_ends_at = clock_at.call(day, 9)
              create_shift.call(
                client: client,
                employee: available_employee.call(employee, floater, slot_starts_at, slot_ends_at),
                starts_at: slot_starts_at,
                ends_at: slot_ends_at,
                service_type: regular_service_type,
              )
              next
            end

            if household_members.include?(client) && shared_slot.call(day, slot_index) &&
                household_members.none? { |member| member_open_slots[member.id].include?([day, slot_index]) }
              if client == shared_lead
                create_shift.call(
                  client: client,
                  also_clients: shared_partners,
                  employee: shared_crew[shared_rotation % shared_crew.length],
                  starts_at: clock_at.call(day, slot[:starts_hour]),
                  ends_at: clock_at.call(day, slot[:ends_hour]),
                  service_type: slot[:service_type],
                )
                shared_rotation += 1
              end
              next
            end

            next if open_slots.include?([day, slot_index])

            if slot_index == 1 && day.saturday?
              create_shift.call(
                client: client,
                support_contact: natural_support,
                starts_at: clock_at.call(day, slot[:starts_hour]),
                ends_at: clock_at.call(day, slot[:ends_hour]),
                service_type: natural_support_service_type,
                name: "Natural Support",
              )
              next
            end

            slot_starts_at = clock_at.call(day, slot[:starts_hour])
            slot_ends_at = clock_at.call(day, slot[:ends_hour])
            create_shift.call(
              client: client,
              employee: available_employee.call(employee, floater, slot_starts_at, slot_ends_at),
              starts_at: slot_starts_at,
              ends_at: slot_ends_at,
              service_type: slot[:service_type],
            )
          end
        end

        training_day = Date.current + 6 + client_index
        create_shift.call(
          client: client,
          employee: floater,
          starts_at: clock_at.call(training_day, 10),
          ends_at: clock_at.call(training_day, 14),
          service_type: training_service_type,
          name: "Training",
        )

        extra_day = Date.current - 12 + client_index
        create_shift.call(
          client: client,
          employee: floater,
          starts_at: clock_at.call(extra_day, 16),
          ends_at: clock_at.call(extra_day, 20),
          service_type: regular_service_type,
        )

        next unless client_index.zero? && !User.exists?(email: "attendant@gmail.com")

        User.create({
          email: "attendant@gmail.com",
          password: dev_password,
          confirmed_at: Time.zone.now,
          time_zone: test_timezone,
          person: crew.first.person
        })
      end
    end

    Rails.logger.info "[seeds] shifts: 24-hour rotation per client from #{schedule_start} to #{schedule_end}"
  end

  if Client.any? && regular_service_type.present? && overnight_service_type.present?
    ActiveRecord::Base.transaction do
      household = Household.joins(:households_clients).distinct.first
      household_members = household ? household.clients.order(:created_at).to_a : []
      household_member_ids = household_members.map(&:id)

      household_members.each do |member|
        member.shift_templates.where(name: "Weekly Schedule").find_each(&:destroy!)
      end

      Client.find_each do |client|
        next if household_member_ids.include?(client.id)

        attendants = client.current_attendants.order(:created_at, :id).to_a
        pattern = Shifts::WeeklyCoveragePattern.attributes(attendants)
        next if pattern.empty?

        template = client.shift_templates.find_or_create_by!(name: "Weekly Schedule")
        template.shift_template_entries.destroy_all
        pattern.each do |entry|
          overnight = entry[:starts_at] == "22:00:00"
          ShiftTemplateEntry.create!(
            shift_template: template,
            day_of_week: entry[:day_of_week],
            starts_at: entry[:starts_at],
            ends_at: entry[:ends_at],
            employee: entry[:employee],
            service_type: overnight ? overnight_service_type : regular_service_type,
            client_ids: [client.id],
          )
        end
      end

      if household && household_members.size > 1
        shared_attendants = Employee
          .joins(:clients_attendants)
          .where(clients_attendants: { client_id: household_member_ids })
          .group("employees.id")
          .having("COUNT(DISTINCT clients_attendants.client_id) = ?", household_member_ids.size)
          .order(:created_at, :id)
          .to_a
        while shared_attendants.size < Shifts::WeeklyCoveragePattern::MINIMUM_ATTENDANTS
          shared_attendants << create_shift_attendant.call(clients: household_members)
        end

        pattern = Shifts::WeeklyCoveragePattern.attributes(shared_attendants)
        unless pattern.empty?
          template = household.shift_templates.find_or_create_by!(name: "Weekly Schedule")
          template.shift_template_entries.destroy_all
          pattern.each do |entry|
            overnight = entry[:starts_at] == "22:00:00"
            ShiftTemplateEntry.create!(
              shift_template: template,
              day_of_week: entry[:day_of_week],
              starts_at: entry[:starts_at],
              ends_at: entry[:ends_at],
              employee: entry[:employee],
              service_type: overnight ? overnight_service_type : regular_service_type,
              client_ids: household_member_ids,
            )
          end
        end
      end
    end

    Rails.logger.info "[seeds] shift templates: 24-hour weekly coverage with overnight wrap"
  end

  admin_user = User.find_by(email: "aviemet@gmail.com") || User.with_role(:admin).first
  if admin_user.present?
    stamped_at = Time.current
    closed_periods = PayPeriod.where(ends_at: ...stamped_at).where(finalized_at: nil)
    closed_periods.find_each do |period|
      Shift.where(timesheet_id: period.timesheet_ids)
        .assigned
        .includes(:calendar_event, :occurrence_approvals)
        .find_each do |shift|
          next if shift.calendar_event&.starts_at.blank?
          next if shift.occurrence_approvals.exists?

          ShiftOccurrenceApproval.create!(
            shift: shift,
            occurrence_starts_at: shift.calendar_event.starts_at,
            facilitator_approved_at: stamped_at,
          )
        end
      period.timesheets.where(approved_at: nil).update_all(approved_at: stamped_at) # rubocop:disable Rails/SkipsModelValidations
      period.calculate!(admin_user)
      period.finalize!(admin_user)
    end

    Rails.logger.info "[seeds] finalized #{closed_periods.count} past pay periods (current period left open)"
  end
end
