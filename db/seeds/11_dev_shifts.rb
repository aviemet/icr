if Rails.env.development?

  dev_password = "Complex1!"
  test_timezone = "America/Los_Angeles"
  seed_anchor_date = Date.current.prev_month.beginning_of_month
  seed_anchor_date += 1 until (1..5).cover?(seed_anchor_date.wday)
  seed_weeks = 6
  attendant_job = Employee::JobTitle.find_by(slug: "attendant")
  regular_service_type = ServiceType.find_by(slug: "regular") || ServiceType.find_by(name: "Regular")

  fulfill_client_schedule_requirements = lambda do |employee:, client:|
    Requirement::Requirement.for_client_schedule_gate(employee, client).includes_associated.each do |requirement|
      requirement.requirement_items.trainings.each do |item|
        training = item.fulfillable
        next if training.blank?

        row = Employee::EmployeesTraining.find_or_initialize_by(employee: employee, training: training)
        row.started_at ||= Time.current
        row.completed_at ||= Time.current
        row.save!
      end
    end
  end

  create_shift_attendant = lambda do |client:|
    employee = FactoryBot.create(:employee, :employed)
    employee.assign_job_title(attendant_job)
    FactoryBot.create(:pay_rate, :active, employee: employee)
    fulfill_client_schedule_requirements.call(employee: employee, client: client)
    FactoryBot.create(:clients_attendant, attendant: employee, client: client)
    employee
  end

  create_shift = lambda do |client:, employee:, starts_at:, duration:, service_type: nil, name: nil|
    event_attrs = {
      starts_at: starts_at,
      ends_at: starts_at + duration,
    }
    event_attrs[:name] = name if name.present?
    event_attrs[:name] = "Open Shift" if employee.nil? && event_attrs[:name].blank?
    calendar_event = FactoryBot.create(:calendar_event, event_attrs)
    shift_attrs = { calendar_event: calendar_event }
    shift_attrs[:service_type] = service_type if service_type.present?
    if employee.nil?
      FactoryBot.create(:shift, :open, shift_attrs)
    else
      FactoryBot.create(:shift, shift_attrs.merge(employee: employee))
    end
    client.calendar_events << calendar_event
    calendar_event
  end

  each_weekly_date = lambda do |anchor:, weeks:, ruby_weekdays:, &block|
    week_start = anchor.to_date.beginning_of_week
    weeks.times do |week_index|
      current_week = week_start + week_index.weeks
      ruby_weekdays.each do |ruby_wday|
        offset = (ruby_wday - 1) % 7
        block.call(current_week + offset.days)
      end
    end
  end

  each_daily_date = lambda do |anchor:, days:, &block|
    days.times do |day_index|
      block.call(anchor.to_date + day_index.days)
    end
  end

  clock_on = lambda do |date:, hour:, minute: 0|
    Time.zone.local(date.year, date.month, date.day, hour, minute, 0)
  end

  if Client.first.calendar_events.empty?
    ActiveRecord::Base.transaction do
      shift_length = 6.hours
      client = Client.first
      first_attendant = nil

      5.times do |index|
        employee = create_shift_attendant.call(client: client)
        FactoryBot.create(:address, contact: employee.contact, category: Category.type("Contact::Address").sample)
        FactoryBot.create(:email, contact: employee.contact, category: Category.type("Contact::Email").sample)
        FactoryBot.create(:phone, contact: employee.contact, category: Category.type("Contact::Phone").sample)

        first_attendant = employee if index == 1

        each_weekly_date.call(anchor: seed_anchor_date, weeks: seed_weeks, ruby_weekdays: (1..5).to_a) do |day|
          create_shift.call(
            client: client,
            employee: employee,
            starts_at: clock_on.call(date: day, hour: 0) + (index * shift_length),
            duration: shift_length,
          )
        end
      end

      unless User.exists?(email: "attendant@gmail.com")
        User.create({
          email: "attendant@gmail.com",
          password: dev_password,
          confirmed_at: Time.zone.now,
          time_zone: test_timezone,
          person: first_attendant.person
        })
      end
    end

    Rails.logger.info "[seeds] weekday shifts: client 1 + attendant user"
  end

  if Shift.open.none? && Client.first.present?
    ActiveRecord::Base.transaction do
      client = Client.first
      open_anchor = seed_anchor_date
      open_anchor += 1 until open_anchor.monday? || open_anchor.wednesday?

      each_weekly_date.call(anchor: open_anchor, weeks: seed_weeks, ruby_weekdays: [1, 3]) do |day|
        create_shift.call(
          client: client,
          employee: nil,
          starts_at: clock_on.call(date: day, hour: 18),
          duration: 6.hours,
        )
      end
    end

    Rails.logger.info "[seeds] open shifts: client 1 (Mon/Wed evenings)"
  end

  if Client.second.calendar_events.empty? && Client.third.calendar_events.empty?
    ActiveRecord::Base.transaction do
      client_2 = Client.second
      client_3 = Client.third

      shift_length = 8.hours
      shifts_per_day = 3
      seed_days = seed_weeks * 7

      employees_for_client_2 = shifts_per_day.times.map { create_shift_attendant.call(client: client_2) }
      employees_for_client_3 = shifts_per_day.times.map { create_shift_attendant.call(client: client_3) }

      each_daily_date.call(anchor: seed_anchor_date, days: seed_days) do |day|
        shifts_per_day.times do |shift_index|
          create_shift.call(
            client: client_2,
            employee: employees_for_client_2[shift_index],
            starts_at: clock_on.call(date: day, hour: shift_index * 8),
            duration: shift_length,
          )

          create_shift.call(
            client: client_3,
            employee: employees_for_client_3[shift_index],
            starts_at: clock_on.call(date: day, hour: (shift_index * 8) + 1),
            duration: shift_length,
          )
        end
      end
    end

    Rails.logger.info "[seeds] daily shifts: household clients 2/3"
  end

  if Client.fourth.calendar_events.empty?
    client = Client.fourth

    ActiveRecord::Base.transaction do
      shift_length = 6.hours

      primary_employees = 5.times.map do
        employee = create_shift_attendant.call(client: client)
        FactoryBot.create(:address, contact: employee.contact, category: Category.type("Contact::Address").sample)
        FactoryBot.create(:email, contact: employee.contact, category: Category.type("Contact::Email").sample)
        FactoryBot.create(:phone, contact: employee.contact, category: Category.type("Contact::Phone").sample)
        employee
      end

      primary_employees.each_with_index do |employee, employee_index|
        each_weekly_date.call(anchor: seed_anchor_date, weeks: seed_weeks, ruby_weekdays: (1..5).to_a) do |day|
          create_shift.call(
            client: client,
            employee: employee,
            starts_at: clock_on.call(date: day, hour: 0) + (employee_index * shift_length),
            duration: shift_length,
          )
        end
      end

      overlap_date = seed_anchor_date + 14.days
      overlap_date += 1 until (1..5).cover?(overlap_date.wday)
      overlap_employee = create_shift_attendant.call(client: client)
      create_shift.call(
        client: client,
        employee: overlap_employee,
        starts_at: clock_on.call(date: overlap_date, hour: 8),
        duration: 8.hours,
      )
    end

    Rails.logger.info "[seeds] weekday shifts: client 4 + one-off overlap"
  end

  training = ServiceType.find_by(name: "Training")
  regular = ServiceType.find_by(name: "Regular")
  special_event_names = ["Day Program", "Natural Support", "Training"]

  if Client.first.present? && training.present? && regular.present? && !Calendar::Event.exists?(name: special_event_names)
    ActiveRecord::Base.transaction do
      client = Client.first
      special_anchor = seed_anchor_date
      special_anchor += 1 until special_anchor.tuesday?

      each_weekly_date.call(anchor: special_anchor, weeks: seed_weeks, ruby_weekdays: [2]) do |day|
        create_shift.call(
          client: client,
          employee: nil,
          starts_at: clock_on.call(date: day, hour: 9),
          duration: 6.hours,
          service_type: regular,
          name: "Day Program",
        )
      end

      each_weekly_date.call(anchor: special_anchor, weeks: seed_weeks, ruby_weekdays: [4]) do |day|
        create_shift.call(
          client: client,
          employee: nil,
          starts_at: clock_on.call(date: day, hour: 14),
          duration: 3.hours,
          service_type: regular,
          name: "Natural Support",
        )
      end

      each_weekly_date.call(anchor: special_anchor, weeks: seed_weeks, ruby_weekdays: [3]) do |day|
        create_shift.call(
          client: client,
          employee: nil,
          starts_at: clock_on.call(date: day, hour: 10),
          duration: 4.hours,
          service_type: training,
          name: "Training",
        )
      end
    end

    Rails.logger.info "[seeds] special events: day program, natural support, training"
  end

  if ShiftTemplate.none? && Client.any? && regular_service_type.present?
    ActiveRecord::Base.transaction do
      Client.find_each do |client|
        attendant = client.current_attendants.first || client.attendants.first
        template = ShiftTemplate.create!(
          client: client,
          name: "Weekly Schedule",
        )

        (0..4).each do |day_of_week|
          ShiftTemplateEntry.create!(
            shift_template: template,
            day_of_week: day_of_week,
            starts_at: "09:00:00",
            ends_at: "15:00:00",
            employee: attendant,
            service_type: regular_service_type,
          )
        end

        ShiftTemplateEntry.create!(
          shift_template: template,
          day_of_week: 0,
          starts_at: "18:00:00",
          ends_at: "22:00:00",
          employee: nil,
          service_type: regular_service_type,
        )
        ShiftTemplateEntry.create!(
          shift_template: template,
          day_of_week: 2,
          starts_at: "18:00:00",
          ends_at: "22:00:00",
          employee: nil,
          service_type: regular_service_type,
        )
      end
    end

    Rails.logger.info "[seeds] shift templates: one weekly pattern per client"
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
      period.finalize!(admin_user)
    end

    Rails.logger.info "[seeds] finalized #{closed_periods.count} past pay periods (current period left open)"
  end
end
