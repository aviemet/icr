module Reports
  module Custom
    class ClientEmergencyAssistanceCard < EmergencyPlanExport
      def build
        content = Pdf::Document.build(title: "Emergency Action Plan", user: user) do |pdf|
          render_card(pdf)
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
        "client-emergency-plan-card-#{slug}-#{Time.current.strftime('%Y%m%d-%H%M%S')}.pdf"
      end

      def render_card(pdf)
        pdf.draw_title_banner
        pdf.label_value("Client", [client.name, home_address].compact_blank.join(" / "))
        pdf.move_down 1
        pdf.label_value("Family/Community Emergency Contact", support_contact_line(plan&.emergency_contact_1))
        pdf.move_down 1
        pdf.label_value("Family/Community Emergency Contact", support_contact_line(plan&.emergency_contact_2))
        pdf.move_down 1
        pdf.label_value("Agency Emergency Contact", agency_contact_line)
        pdf.move_down 1
        pdf.label_value("Office Emergency Number", present(company_office_phone))
        pdf.move_down 1
        pdf.label_value("Evacuation Contact", support_contact_line(plan&.evacuation_contact_1))
        pdf.move_down 1
        pdf.label_value("Evacuation Contact", support_contact_line(plan&.evacuation_contact_2))
        pdf.move_down 1
        pdf.label_value("Preferred Hospital", present(client.preferred_hospital))
        pdf.move_down 1
        pdf.label_value("Physician Name", present(physician_name))
        pdf.move_down 1
        pdf.label_value("Physical/Mental Health Info", present(plan&.physical_mental_health_info))
        pdf.move_down 1
        pdf.label_value("Takes Medication", yes_no(takes_medications?))
        pdf.move_down 1
        pdf.label_value("Allergies", allergy_summary)
        pdf.move_down 1
        pdf.label_value("Other Pertinent Info", present(plan&.other_pertinent_info))
        pdf.move_down 1
        pdf.label_value("Can Client Access 911", yes_no(plan&.can_access_911))
        pdf.move_down 1
        pdf.label_value("Can Client Access the Emergency Number", yes_no(plan&.can_access_emergency_number))
      end
    end
  end
end
