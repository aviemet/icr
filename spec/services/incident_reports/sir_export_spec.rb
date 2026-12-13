require "rails_helper"
require "zip"
require "nokogiri"

RSpec.describe IncidentReports::SirExport do
  def rceb_center
    RegionalCenter.find_by(code: "rceb") || create(:regional_center, code: "rceb", name: "Regional Center of the East Bay")
  end

  def decrypted_xml(bytes)
    plain = IncidentReports::OfficeCrypto.decrypt(bytes, "sir")
    xml = nil
    Zip::File.open_buffer(plain) { |zip| xml = zip.read("word/document.xml") }
    Nokogiri::XML(xml)
  end

  def field_text(document, field_index)
    ns = { "w" => IncidentReports::DocxFields::WORD_NS }
    index = -1
    current = nil
    seen = false
    texts = Hash.new { |hash, key| hash[key] = [] }
    document.xpath("//w:fldChar | //w:t", ns).each do |node|
      if node.name == "fldChar"
        type = node["w:fldCharType"]
        if type == "begin" && node.at_xpath("./w:ffData", ns)
          index += 1
          current = index
          seen = false
        elsif type == "separate"
          seen = true
        elsif type == "end"
          seen = false
          current = nil
        end
      elsif seen && current
        texts[current] << node.text
      end
    end
    texts[field_index].join
  end

  def checked_indexes(document)
    ns = { "w" => IncidentReports::DocxFields::WORD_NS }
    document.xpath("//w:ffData", ns).each_with_index.filter_map do |field, index|
      checked = field.at_xpath("./w:checkBox/w:checked", ns)
      index if checked && ["1", "true"].include?(checked["w:val"].to_s)
    end
  end

  def document_text(document)
    ns = { "w" => IncidentReports::DocxFields::WORD_NS }
    document.xpath("//w:t", ns).map(&:text).join
  end

  it "fills the RCEB form, writes duplicate field names by index, and encrypts with password sir" do
    company = Company.instance
    company.update!(name: "Acme Care", vendor_type: "ILS", vendor_number: "VN100", vendor_licensed: true)
    create(:phone, contact: company.contact, number: "5105550100", name: "Office")
    company.contact.update!(primary_phone: company.contact.phones.last)

    report = create(
      :incident_report,
      regional_center: rceb_center,
      client_name: "Jordan Hale",
      client_dob: "1990-01-02",
      client_sex: "female",
      client_uci: "1234567",
      incident_types: ["abuse_physical", "crime_larceny", "hospital_nutrition_alt"],
      crime_type_other: "package theft",
      other_type_specify: "unlisted event",
      last_fall_on: Date.new(2026, 11, 1),
      description: "Staff observed a physical incident.",
      individual_priority: "Staying with a preferred attendant",
      occurred_at: Time.zone.local(2026, 12, 9, 15, 15),
      incident_date_certainty: "definitive",
      incident_time_certainty: "approximate",
      perpetrator_relationship: "vendor_employee",
      location_kind: "consumer_residence",
      ccl_contacted: true,
      ccl_contact_name: "CCL Desk",
      police_contact_name: "Officer Lane",
      police_badge: "4412",
    )

    export = described_class.call(incident_report: report, user: create(:user, :admin), regional_center: rceb_center)

    expect(export[:content_type]).to include("wordprocessingml")
    expect(export[:filename]).to eq("SIR - Jordan Hale - December 9, 2026 - Regional Center of the East Bay.docx")

    Setting.sir_title_format = "{last_name} SIR {incident_date:YYYY-MM-DD}"
    custom_export = described_class.call(incident_report: report, user: create(:user, :admin), regional_center: rceb_center)
    expect(custom_export[:filename]).to eq("Hale SIR 2026-12-09.docx")
    expect(IncidentReports::OfficeCrypto.encrypted?(export[:content])).to be(true)
    expect { IncidentReports::OfficeCrypto.decrypt(export[:content], "wrong") }.to raise_error(IncidentReports::OfficeCrypto::Error)

    document = decrypted_xml(export[:content])
    checked = checked_indexes(document)

    expect(checked).to include(3, 9, 45, 64, 87, 93, 99, 107, 114, 120)
    expect(checked).not_to include(2, 10, 115)
    expect(field_text(document, 0)).to include("Jordan Hale")
    expect(field_text(document, 47)).to include("package theft")
    expect(field_text(document, 85)).to include("unlisted event")
    expect(field_text(document, 86)).to include("12/09/2026")
    expect(field_text(document, 53)).to include("11/01/2026")
    expect(field_text(document, 130)).to include("Officer Lane")
    expect(field_text(document, 131)).to include("4412")
    expect(field_text(document, 145)).to include("Staff observed a physical incident.")
    expect(field_text(document, 146)).to include("Staying with a preferred attendant")
    expect(document_text(document)).to include("Acme Care")
    expect(document_text(document)).to include("ILS")
    expect(document_text(document)).to include("VN100")
    expect(document_text(document)).to include("5105550100")
  end

  it "chooses the template from the report regional center and returns a canonical PDF otherwise" do
    admin = create(:user, :admin)
    rceb_report = create(:incident_report, regional_center: rceb_center, client_name: "Jordan Hale")
    other_center = create(:regional_center, code: "nrc", name: "North Regional Center")
    other_report = create(:incident_report, regional_center: other_center, client_name: "Jordan Hale")

    rceb_export = described_class.call(incident_report: rceb_report, user: admin)
    pdf_export = described_class.call(incident_report: other_report, user: admin)

    expect(rceb_export[:filename]).to eq(
      "SIR - Jordan Hale - #{rceb_report.occurred_at.in_time_zone.to_date.strftime('%B %-d, %Y')} - Regional Center of the East Bay.docx",
    )
    expect(pdf_export[:filename]).to eq(
      "SIR - Jordan Hale - #{other_report.occurred_at.in_time_zone.to_date.strftime('%B %-d, %Y')} - North Regional Center.pdf",
    )
    expect(pdf_export[:content_type]).to eq("application/pdf")
    expect(pdf_export[:content].start_with?("%PDF")).to be(true)
    pdf_text = pdf_export[:content].scan(/<([0-9a-fA-F]+)>/).flatten.map { |chunk| [chunk].pack("H*") }.join
    expect(pdf_text).to include("Internal Special Incident Report")
    expect(pdf_text).to include("North Regional Center")
  end

  it "strips filename characters that would break a download name" do
    report = create(
      :incident_report,
      regional_center: rceb_center,
      client_name: "Jordan / Hale?",
      occurred_at: Time.zone.local(2026, 12, 9, 15, 15),
    )

    export = described_class.call(incident_report: report, user: create(:user, :admin), regional_center: rceb_center)

    expect(export[:filename]).to eq("SIR - Jordan Hale - December 9, 2026 - Regional Center of the East Bay.docx")
  end
end
