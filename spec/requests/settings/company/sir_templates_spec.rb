require "rails_helper"
require "zip"
require "nokogiri"
require_relative "../../../support/devise"

RSpec.describe "Settings company SIR templates" do
  def rceb_center
    RegionalCenter.find_by(code: "rceb") || create(:regional_center, code: "rceb", name: "Regional Center of the East Bay")
  end

  def rewrite_docx(bytes)
    entries = {}
    Zip::File.open_buffer(bytes) do |zip|
      zip.each do |entry|
        next if entry.directory?

        entries[entry.name] = entry.get_input_stream.read
      end
    end
    document = Nokogiri::XML(entries.fetch("word/document.xml"))
    yield document
    entries["word/document.xml"] = document.to_xml
    Zip::OutputStream.write_buffer do |stream|
      entries.each do |name, content|
        stream.put_next_entry(name)
        stream.write(content)
      end
    end.string
  end

  def uploaded_file(bytes, filename)
    file = Tempfile.new([filename, ".docx"])
    file.binmode
    file.write(bytes)
    file.flush
    file.rewind
    Rack::Test::UploadedFile.new(file.path, "application/vnd.openxmlformats-officedocument.wordprocessingml.document", original_filename: "#{filename}.docx")
  end

  login_user(:admin)

  before do
    Company.instance.update!(regional_center: rceb_center)
  end

  it "uses a matching replacement upload on the next export" do
    marked = rewrite_docx(IncidentReports::SirTemplates::Rceb.shipped_bytes) do |document|
      ns = { "w" => IncidentReports::DocxFields::WORD_NS }
      node = document.xpath("//w:t", ns).find { |text| text.text == "Vendor Name: " }
      node.content = "SIR TEMPLATE MARKER"
    end

    post settings_company_sir_template_url, params: { sir_template: uploaded_file(marked, "matching") }

    expect(response).to redirect_to(settings_company_incident_reports_path)
    company = Company.instance
    expect(company.sir_template_override).to be_attached
    expect(company.sir_template_override_code).to eq("rceb")

    report = create(:incident_report, regional_center: rceb_center, client_name: "Jordan Hale")
    export = IncidentReports::SirExport.call(incident_report: report, user: @user, regional_center: rceb_center)
    plain = IncidentReports::OfficeCrypto.decrypt(export[:content], "sir")
    xml = nil
    Zip::File.open_buffer(plain) { |zip| xml = zip.read("word/document.xml") }

    expect(xml).to include("SIR TEMPLATE MARKER")
    expect(xml).to include("Jordan Hale")
  end

  it "rejects a replacement whose field sequence does not match" do
    mismatched = rewrite_docx(IncidentReports::SirTemplates::Rceb.shipped_bytes) do |document|
      ns = { "w" => IncidentReports::DocxFields::WORD_NS }
      field = document.at_xpath("//w:ffData", ns)
      input = field.at_xpath("./w:textInput", ns)
      input.name = "checkBox"
    end

    post settings_company_sir_template_url, params: { sir_template: uploaded_file(mismatched, "mismatch") }

    expect(response).to redirect_to(settings_company_incident_reports_path)
    expect(Company.instance.sir_template_override).not_to be_attached
  end

  it "clears a stored SIR template override" do
    matching = rewrite_docx(IncidentReports::SirTemplates::Rceb.shipped_bytes) do |document|
      ns = { "w" => IncidentReports::DocxFields::WORD_NS }
      node = document.xpath("//w:t", ns).find { |text| text.text == "Vendor Name: " }
      node.content = "SIR TEMPLATE MARKER"
    end

    post settings_company_sir_template_url, params: { sir_template: uploaded_file(matching, "matching") }
    expect(Company.instance.sir_template_override).to be_attached

    delete settings_company_sir_template_url

    expect(response).to redirect_to(settings_company_incident_reports_path)
    expect(Company.instance.sir_template_override).not_to be_attached
    expect(Company.instance.sir_template_override_code).to be_nil
  end
end
