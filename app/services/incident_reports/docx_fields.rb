require "zip"
require "nokogiri"

module IncidentReports
  class DocxFields
    WORD_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main".freeze

    def self.sequence(docx_bytes)
      new(docx_bytes).sequence
    end

    def initialize(docx_bytes)
      @docx_bytes = docx_bytes
    end

    def sequence
      document_xml = read_document
      xml = Nokogiri::XML(document_xml)
      xml.xpath("//w:ffData", "w" => WORD_NS).map do |field|
        kind = if field.at_xpath("./w:checkBox", "w" => WORD_NS)
                 "checkBox"
               elsif field.at_xpath("./w:textInput", "w" => WORD_NS)
                 "textInput"
               else
                 "other"
               end
        name = field.at_xpath("./w:name", "w" => WORD_NS)&.[]("w:val").to_s
        [kind, name]
      end
    end

    def fill(checkbox_values, text_values, replacements = {})
      entries = unzip
      xml = Nokogiri::XML(entries.fetch("word/document.xml"))
      fields = xml.xpath("//w:ffData", "w" => WORD_NS)
      fields.each_with_index do |field, index|
        if field.at_xpath("./w:checkBox", "w" => WORD_NS)
          set_checkbox(field, checkbox_values[index] == true)
        elsif field.at_xpath("./w:textInput", "w" => WORD_NS)
          set_text(field, text_values[index])
        end
      end

      replacements.each do |from, to|
        xml.xpath("//w:t", "w" => WORD_NS).each do |node|
          node.content = to.to_s if node.content == from
        end
      end

      entries["word/document.xml"] = xml.to_xml(save_with: Nokogiri::XML::Node::SaveOptions::AS_XML)
      zip(entries)
    end

    private

    def read_document
      unzip.fetch("word/document.xml")
    end

    def unzip
      entries = {}
      Zip::File.open_buffer(@docx_bytes) do |zip_file|
        zip_file.each do |entry|
          next if entry.directory?

          entries[entry.name] = entry.get_input_stream.read
        end
      end
      entries
    end

    def zip(entries)
      Zip::OutputStream.write_buffer do |stream|
        entries.each do |name, content|
          stream.put_next_entry(name)
          stream.write(content)
        end
      end.string
    end

    def set_checkbox(field, checked)
      box = field.at_xpath("./w:checkBox", "w" => WORD_NS)
      checked_node = box.at_xpath("./w:checked", "w" => WORD_NS)
      if checked_node
        checked_node["w:val"] = checked ? "1" : "0"
      else
        node = Nokogiri::XML::Node.new("w:checked", field.document)
        node["w:val"] = checked ? "1" : "0"
        box.add_child(node)
      end
      default_node = box.at_xpath("./w:default", "w" => WORD_NS)
      default_node["w:val"] = checked ? "1" : "0" if default_node
    end

    def set_text(field, value)
      return if value.nil?

      run = field.parent
      node = run&.next_sibling
      seen_separate = false
      text_nodes = []
      while node
        if node.name == "r"
          char = node.at_xpath("./w:fldChar", "w" => WORD_NS)
          if char && char["w:fldCharType"] == "separate"
            seen_separate = true
          elsif char && char["w:fldCharType"] == "end"
            break
          elsif seen_separate
            text_nodes.concat(node.xpath(".//w:t", "w" => WORD_NS).to_a)
          end
        elsif node.name == "fldChar" || node.element?
          char = node.at_xpath(".//w:fldChar", "w" => WORD_NS)
          if char && char["w:fldCharType"] == "end" && seen_separate
            break
          end
        end
        node = node.next_sibling
        break if node.nil? && false
      end

      if text_nodes.empty?
        paragraph = field.ancestors.find { |ancestor| ancestor.name == "p" }
        return if paragraph.nil?

        text_nodes = collect_following_text(field)
      end

      return if text_nodes.empty?

      text_nodes.first.content = value.to_s
      text_nodes.drop(1).each { |text_node| text_node.content = "" }
    end

    def collect_following_text(field)
      nodes = []
      current = field.parent
      seen_separate = false
      while current
        current = next_run(current)
        break if current.nil?

        char = current.at_xpath(".//w:fldChar", "w" => WORD_NS)
        if char && char["w:fldCharType"] == "separate"
          seen_separate = true
          next
        end
        break if char && char["w:fldCharType"] == "end"

        nodes.concat(current.xpath(".//w:t", "w" => WORD_NS).to_a) if seen_separate
      end
      nodes
    end

    def next_run(node)
      return node.next_sibling if node.next_sibling

      parent = node.parent
      sibling = parent&.next_sibling
      while sibling
        run = sibling.at_xpath(".//w:r", "w" => WORD_NS) || (sibling.name == "r" ? sibling : sibling.children.find { |child| child.name == "r" })
        return sibling.name == "r" ? sibling : sibling.xpath(".//w:r", "w" => WORD_NS).first if run || sibling.name == "p"

        sibling = sibling.next_sibling
      end
      nil
    end
  end
end
