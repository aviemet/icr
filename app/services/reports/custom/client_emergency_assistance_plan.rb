module Reports
  module Custom
    class ClientEmergencyAssistancePlan < EmergencyPlanExport
      def build
        content = Pdf::Document.build(title: "Emergency Assistance Plan", user: user) do |pdf|
          render_header(pdf)
          render_contacts(pdf)
          render_specific_information(pdf)
          render_household_safety(pdf)
          render_locations(pdf)
          render_evacuation(pdf)
          render_responses(pdf)
        end

        {
          content: content,
          filename: filename,
          content_type: "application/pdf",
        }
      end

      private

      def filename
        slug = client.slug.presence || client.id
        "client-emergency-plan-#{slug}-#{Time.current.strftime('%Y%m%d-%H%M%S')}.pdf"
      end

      def render_header(pdf)
        pdf.draw_title_banner
        pdf.label_value("Client", client.name)
        pdf.move_down 1
        pdf.label_value("Annual Month", month_name(plan&.annual_review_month))
        pdf.move_down 1
        pdf.label_value("Quarterly Review Months", month_names(plan&.quarterly_review_months))
        pdf.move_down 1
        pdf.label_value("Reviewed On", plan&.reviewed_on.present? ? Formatters.date(plan.reviewed_on) : blank)
      end

      def render_contacts(pdf)
        pdf.section("Emergency Contact Information")
        pdf.label_value("Emergency Contact 1", support_contact_line(plan&.emergency_contact_1))
        pdf.move_down 1
        pdf.label_value("Emergency Contact 2", support_contact_line(plan&.emergency_contact_2))
        pdf.move_down 1
        pdf.label_value("Agency Emergency Contact", agency_contact_line)
        pdf.move_down 1
        pdf.label_value("Office Emergency Number", present(company_office_phone))
        pdf.move_down 1
        pdf.label_value("Regional Center Contact", present([
          plan&.regional_center_contact_name,
          plan&.regional_center_contact_phone,
        ].compact_blank.join(" / ")),)
        pdf.move_down 1
        pdf.label_value("Regional Center Office Phone", present(regional_center_office_phone))
      end

      def render_specific_information(pdf)
        pdf.section("Specific Emergency Information")
        pdf.label_value("Client Physical Address", present(home_address))
        pdf.move_down 1
        pdf.label_value("Directions to Client Home", present(plan&.directions_to_home))
        pdf.move_down 1
        pdf.label_value("Physical/Mental Health Information", present(plan&.physical_mental_health_info))
        pdf.move_down 1
        pdf.label_value("Requires 24 Hour Staffing", yes_no(client.requires_24_hour_coverage))
        pdf.move_down 1
        pdf.label_value("Ambulatory", yes_no(plan&.ambulatory))
        pdf.move_down 1
        pdf.label_value("Verbal", yes_no(plan&.verbal))
        pdf.move_down 1
        pdf.label_value("Primary Language", present(client.preferred_language))
        pdf.move_down 1
        pdf.label_value("Pertinent Communication Information", present(client.communication_notes))
        pdf.move_down 1
        pdf.label_value("Takes Medications", yes_no(takes_medications?))
        pdf.move_down 1
        pdf.label_value("Adaptive Equipment Needs", present(plan&.adaptive_equipment_needs))
        pdf.move_down 1
        pdf.label_value("Adaptive Equipment Portable", yes_no(plan&.adaptive_equipment_portable))
        pdf.move_down 1
        pdf.label_value("Adaptive Equipment Portable Explain", present(plan&.adaptive_equipment_portable_explain))
        pdf.move_down 1
        pdf.label_value("Personal Care Needs", present(plan&.personal_care_needs))
        pdf.move_down 1
        pdf.label_value("Allergies", allergy_summary)
        pdf.move_down 1
        pdf.label_value("Preferred Hospital", present(client.preferred_hospital))
        pdf.move_down 1
        pdf.label_value("Physician", present(physician_name))
        pdf.move_down 1
        pdf.label_value("Can Provide Basic First Aid", yes_no(plan&.can_provide_basic_first_aid))
        pdf.move_down 1
        pdf.label_value("Can Access 911", yes_no(plan&.can_access_911))
        pdf.move_down 1
        pdf.label_value("Can Access the Emergency Number", yes_no(plan&.can_access_emergency_number))
      end

      def render_household_safety(pdf)
        pdf.section("General Household Safety")
        pdf.label_value("Can Safely Use Household Appliances", yes_no(plan&.can_use_appliances_safely))
        pdf.move_down 1
        pdf.label_value("Appliances Explain", present(plan&.appliances_explain))
        pdf.move_down 1
        pdf.label_value("Can Hear the Fire Alarm", yes_no(plan&.can_hear_fire_alarm))
        pdf.move_down 1
        pdf.label_value("End of Life Paperwork on File", yes_no(plan&.end_of_life_paperwork_on_file))
        pdf.move_down 1
        pdf.label_value("Household Safety Explain", present(plan&.household_safety_explain))
      end

      def render_locations(pdf)
        pdf.section("Locations")
        pdf.label_value("Fire Extinguisher", present(plan&.fire_extinguisher_location))
        pdf.move_down 1
        pdf.label_value("Fire Extinguisher Tested By", present(plan&.fire_extinguisher_tested_by))
        pdf.move_down 1
        pdf.label_value("Home Log", present(plan&.home_log_location))
        pdf.move_down 1
        pdf.label_value("First Aid Supplies", present(plan&.first_aid_supplies_location))
        pdf.move_down 1
        pdf.label_value("Other Pertinent Information", present(plan&.other_pertinent_info))
      end

      def render_evacuation(pdf)
        pdf.section("Emergency Evacuation Plan")
        pdf.label_value("Designated Meeting Place", present(plan&.designated_meeting_place))
        pdf.move_down 1
        pdf.label_value("Evacuation Contact 1", support_contact_line(plan&.evacuation_contact_1))
        pdf.move_down 1
        pdf.label_value("Evacuation Contact 2", support_contact_line(plan&.evacuation_contact_2))
        pdf.move_down 1
        pdf.label_value("Other Evacuation Information", present(plan&.other_evacuation_info))
      end

      def render_responses(pdf)
        pdf.section("Specific Emergency Responses")
        responses = ordered_responses
        return if responses.empty?

        responses.each do |response|
          heading = response.kind_other? ? response.label : response.kind.to_s.humanize
          pdf.label_value(heading, present(response.description))
          pdf.move_down 1
        end
      end
    end
  end
end
