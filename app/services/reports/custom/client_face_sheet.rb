# frozen_string_literal: true

module Reports
  module Custom
    class ClientFaceSheet < Base
      def self.category
        "clients"
      end

      def self.phi?
        true
      end

      def self.authorized?(user)
        Pundit.policy!(user, Client).index?
      end

      def self.filters
        {
          "client_id" => { label: "Client", type: :client, required: true },
        }
      end

      def build
        content = Pdf::Document.build(title: "Face Sheet", user: user) do |pdf|
          render_identity(pdf)
          render_allergies(pdf)
          render_diagnoses(pdf)
          render_prescriptions(pdf)
          render_trainings(pdf)
          render_attendants(pdf)
        end

        {
          content: content,
          filename: filename,
          content_type: "application/pdf",
        }
      end

      private

      attr_reader :client

      def authorize!
        client_id = params.fetch("client_id")
        @client = Pundit.policy_scope!(user, Client)
          .with_attached_portrait
          .includes(
            :identifications,
            :allergies,
            :diagnoses,
            :trainings,
            person: { contact: [:primary_address, :primary_phone] },
            prescriptions: [:medication, :dosage, { doctor: :person }],
            current_attendants: { person: { contact: :primary_phone } },
          )
          .find(client_id)
      rescue ActiveRecord::RecordNotFound
        raise Pundit::NotAuthorizedError, "not allowed to export this client face sheet"
      end

      def filename
        slug = client.slug.presence || client.id
        "client-face-sheet-#{slug}-#{Time.current.strftime('%Y%m%d-%H%M%S')}.pdf"
      end

      def render_identity(pdf)
        person = client.person
        contact = person&.contact
        address = contact&.resolved_primary_address
        phone = contact&.resolved_primary_phone
        portrait_path = portrait_tempfile_path

        begin
          pdf.with_side_portrait(portrait_path) do
            pdf.draw_title_banner
            render_identity_header(pdf, person, address, phone)
          end
        ensure
          File.delete(portrait_path) if portrait_path.present? && File.exist?(portrait_path)
        end

        render_identity_details(pdf, person)
      end

      def render_identity_header(pdf, person, address, phone)
        pdf.field_row(
          "Name",
          person&.name,
          "SSN",
          blank,
          left_options: { value_color: pdf.accent_color, value_style: :bold },
        )
        pdf.field_row("Phone", phone&.number, "MediCal/Medicaid #", client.medi_cal_number)

        line1 = format_address_line1(address)
        city = format_address_city(address)
        pdf.field_row("Address", line1, "State Id #", state_id_number)
        pdf.field_row(nil, city.present? ? "  #{city}" : " ", "UCI #", client.uci_number, left_options: { plain: true })
        pdf.field_row(nil, " ", "Medi-Care #", blank, left_options: { plain: true })
      end

      def render_identity_details(pdf, person)
        pdf.label_value_line([
          ["Sex", blank],
          ["Height", blank],
          ["Weight", blank],
        ])
        pdf.move_down 1
        pdf.label_value_line([
          ["Hair Color", blank],
          ["Eye Color", blank],
        ])
        pdf.move_down 1
        pdf.label_value("Birth Date", format_date(person&.dob))
        pdf.move_down 1
        pdf.label_value("Start Date", format_date(client.active_at))
        pdf.move_down 4
        pdf.label_value("Identifying Characteristics", blank)
        pdf.move_down 2
        pdf.label_value("Comments", client.communication_notes)
        pdf.move_down 1
        pdf.label_value("Preferred Hospital", client.preferred_hospital)
        pdf.move_down 1
        pdf.label_value("Conserved", blank)
        pdf.move_down 1
        pdf.label_value("Client #", client.number)
      end

      def portrait_tempfile_path
        return unless client.portrait.attached?

        extension = File.extname(client.portrait.filename.to_s).presence || ".jpg"
        tempfile = Tempfile.new(["client-portrait", extension])
        tempfile.binmode
        tempfile.write(client.portrait.download)
        tempfile.close
        tempfile.path
      end

      def render_allergies(pdf)
        pdf.section("Allergies")
        allergies = client.allergies.select(&:active?)
        return if allergies.empty?

        allergies.each do |allergy|
          parts = [allergy.name, allergy.reaction.presence, allergy.severity.presence].compact
          pdf.paragraph(parts.join(" - "))
        end
      end

      def render_diagnoses(pdf)
        pdf.section("Diagnoses")
        diagnoses = client.diagnoses.select(&:active?)
        return if diagnoses.empty?

        diagnoses.each do |diagnosis|
          label = [diagnosis.name, diagnosis.code.presence].compact.join(" / ")
          pdf.paragraph(label)
        end
      end

      def render_prescriptions(pdf)
        pdf.section("Medication")
        prescriptions = client.prescriptions.select { |prescription|
          prescription.starts_at.present? &&
            prescription.starts_at <= Date.current &&
            (prescription.ends_at.nil? || prescription.ends_at >= Date.current)
        }
        return if prescriptions.empty?

        headers = [
          "Medication (Generic)",
          "Dosage/Strength",
          "Prescribed for",
          "Frequency",
          "Time of Day",
          "Script by",
        ]
        rows = prescriptions.map { |prescription| prescription_row(prescription) }
        pdf.table(headers, rows)
      end

      def prescription_row(prescription)
        medication = prescription.medication
        dosage = prescription.dosage
        med_label = [medication&.name, medication&.generic_name.presence].compact.join(" / ")
        strength = [
          format_number(dosage&.amount),
          dosage&.amount_unit,
        ].compact.join(" ")
        frequency = dosage_frequency(dosage)

        [
          present(med_label),
          present(strength),
          present(client.name),
          present(frequency),
          present(dosage&.notes),
          present(prescription.doctor&.name),
        ]
      end

      def dosage_frequency(dosage)
        return if dosage.blank?

        amount = dosage.freq_amount
        period = dosage.freq_period
        return period.to_s.humanize if amount.blank?

        count = format_number(amount)
        unit = count == 1 ? "time" : "times"
        "#{count} #{unit} per #{period}"
      end

      def format_number(value)
        return if value.blank?

        value.to_d == value.to_i ? value.to_i : value
      end

      def render_trainings(pdf)
        pdf.section("Immunizations/Clearances")
        trainings = client.trainings
        return if trainings.empty?

        headers = ["Immunization/Clearance", "Most Recent Date", "Immunization/Clearance Notes"]
        rows = trainings.map { |training|
          [present(training.name), blank, blank]
        }
        pdf.table(headers, rows)
      end

      def render_attendants(pdf)
        pdf.section("Employee Information")
        pdf.label_value("Company Phone #", blank)
        pdf.move_down 2

        attendants = client.current_attendants
        return if attendants.empty?

        headers = ["Employee", "Phone"]
        rows = attendants.map { |attendant|
          phone = attendant.person&.contact&.resolved_primary_phone&.number
          [present(attendant.name), present(phone)]
        }
        pdf.table(headers, rows)
      end

      def state_id_number
        identification = client.identifications.find(&:state_id?)
        identification&.number
      end

      def format_address_line1(address)
        return if address.blank?

        [address.address, address.address_2.presence].compact_blank.join(", ")
      end

      def format_address_city(address)
        return if address.blank?

        [address.city, address.region, address.postal].compact_blank.join(", ")
      end

      def format_date(value)
        return if value.blank?

        I18n.l(value.to_date)
      end
    end
  end
end
