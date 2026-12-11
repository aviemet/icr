module IncidentReports
  class CompoundFile
    SIGNATURE = "\xD0\xCF\x11\xE0\xA1\xB1\x1A\xE1".b
    ENDOFCHAIN = 0xFFFFFFFE
    FREESECT = 0xFFFFFFFF
    FATSECT = 0xFFFFFFFD
    NOSTREAM = 0xFFFFFFFF

    Entry = Struct.new(:name, :type, :left, :right, :child, :start, :size, :raw, keyword_init: true)

    def self.read(bytes)
      new(bytes).read
    end

    def self.write(entries, streams)
      Writer.new(entries, streams).write
    end

    def initialize(bytes)
      @bytes = bytes.b
    end

    def read
      sector_size = 1 << u16(0x1E)
      mini_size = 1 << u16(0x20)
      fat_count = u32(0x2C)
      first_directory = u32(0x30)
      mini_cutoff = u32(0x38)
      first_mini_fat = u32(0x3C)
      mini_fat_count = u32(0x40)

      fat_sectors = u32_array(0x4C, 109).select { |sector| sector < 0xFFFFFFFA }.first(fat_count)
      fat = fat_sectors.flat_map { |sector| sector_bytes(sector, sector_size).unpack("V*") }

      directory = read_chain(first_directory, fat, sector_size)
      entries = []
      directory.bytesize.times.each_slice(128) do |slice|
        raw = directory.byteslice(slice.first, 128)
        next if raw.nil? || raw.bytesize < 128

        name_length = raw.byteslice(64, 2).unpack1("v")
        name = raw.byteslice(0, name_length).force_encoding("UTF-16LE").encode("UTF-8").delete("\0")
        entries << Entry.new(
          name: name,
          type: raw.getbyte(66),
          left: raw.byteslice(68, 4).unpack1("V"),
          right: raw.byteslice(72, 4).unpack1("V"),
          child: raw.byteslice(76, 4).unpack1("V"),
          start: raw.byteslice(116, 4).unpack1("V"),
          size: raw.byteslice(120, 8).unpack1("Q<"),
          raw: raw,
        )
      end

      root = entries.find { |entry| entry.type == 5 }
      mini_stream = root&.size&.positive? ? read_chain(root.start, fat, sector_size).byteslice(0, root.size).to_s : "".b
      mini_fat = []
      if mini_fat_count.positive? && first_mini_fat < 0xFFFFFFFA
        mini_fat_bytes = read_chain(first_mini_fat, fat, sector_size)
        mini_fat = mini_fat_bytes.unpack("V*")
      end

      streams = {}
      entries.each do |entry|
        next unless entry.type == 2

        streams[entry.name] = if entry.size < mini_cutoff
                                read_mini(entry.start, entry.size, mini_stream, mini_fat, mini_size)
                              else
                                read_chain(entry.start, fat, sector_size).byteslice(0, entry.size).to_s
                              end
      end

      { entries: entries, streams: streams }
    end

    private

    def u16(offset)
      @bytes.byteslice(offset, 2).unpack1("v")
    end

    def u32(offset)
      @bytes.byteslice(offset, 4).unpack1("V")
    end

    def u32_array(offset, count)
      @bytes.byteslice(offset, count * 4).unpack("V*")
    end

    def sector_bytes(index, sector_size)
      @bytes.byteslice(512 + (index * sector_size), sector_size)
    end

    def read_chain(start, fat, sector_size)
      output = "".b
      sector = start
      seen = {}
      while sector < 0xFFFFFFFA
        break if seen[sector]

        seen[sector] = true
        output << sector_bytes(sector, sector_size).to_s
        sector = fat[sector]
      end
      output
    end

    def read_mini(start, size, mini_stream, mini_fat, mini_size)
      output = "".b
      sector = start
      seen = {}
      while sector < 0xFFFFFFFA && output.bytesize < size
        break if seen[sector]

        seen[sector] = true
        output << mini_stream.byteslice(sector * mini_size, mini_size).to_s
        sector = mini_fat[sector]
      end
      output.byteslice(0, size).to_s
    end

    class Writer
      def initialize(entries, streams)
        @entries = entries
        @streams = streams
      end

      def write
        sector_size = 512
        mini_size = 64
        sectors = []
        fat = []

        mini_stream = "".b
        mini_fat = []
        placements = {}

        @entries.each do |entry|
          next unless entry.type == 2

          data = (@streams[entry.name] || "".b).b
          if data.bytesize < 4096
            start = mini_fat.length
            chunks = [data.bytesize, 1].max
            count = (data.bytesize / mini_size.to_f).ceil
            count = 1 if count.zero? && data.bytesize.positive?
            count = 0 if data.bytesize.zero?
            count.times do |index|
              chunk = data.byteslice(index * mini_size, mini_size).to_s
              chunk = chunk.ljust(mini_size, "\0")
              mini_stream << chunk
              mini_fat << (index == count - 1 ? ENDOFCHAIN : mini_fat.length + 1)
            end
            placements[entry.name] = { start: data.bytesize.zero? ? ENDOFCHAIN : start, size: data.bytesize }
            chunks
          else
            start = sectors.length
            padded = data.dup
            padded << "\0" while (padded.bytesize % sector_size).positive?
            padded.bytesize.div(sector_size).times do |index|
              sectors << padded.byteslice(index * sector_size, sector_size)
              fat << (index == padded.bytesize.div(sector_size) - 1 ? ENDOFCHAIN : sectors.length)
            end
            placements[entry.name] = { start: start, size: data.bytesize }
          end
        end

        mini_stream_start = ENDOFCHAIN
        if mini_stream.bytesize.positive?
          mini_stream << "\0" while (mini_stream.bytesize % sector_size).positive?
          mini_stream_start = sectors.length
          count = mini_stream.bytesize / sector_size
          count.times do |index|
            sectors << mini_stream.byteslice(index * sector_size, sector_size)
            fat << (index == count - 1 ? ENDOFCHAIN : sectors.length)
          end
        end

        mini_fat_start = ENDOFCHAIN
        mini_fat_count = 0
        if mini_fat.any?
          mini_fat_bytes = mini_fat.pack("V*")
          mini_fat_bytes << [FREESECT].pack("V") while (mini_fat_bytes.bytesize % sector_size).positive?
          mini_fat_start = sectors.length
          mini_fat_count = mini_fat_bytes.bytesize / sector_size
          mini_fat_count.times do |index|
            sectors << mini_fat_bytes.byteslice(index * sector_size, sector_size)
            fat << (index == mini_fat_count - 1 ? ENDOFCHAIN : sectors.length)
          end
        end

        directory_start = sectors.length
        directory = "".b
        @entries.each do |entry|
          raw = entry.raw.dup
          if entry.type == 5
            raw[116, 4] = [mini_stream_start].pack("V")
            raw[120, 8] = [mini_stream.bytesize].pack("Q<")
          elsif entry.type == 2
            placement = placements.fetch(entry.name)
            raw[116, 4] = [placement[:start]].pack("V")
            raw[120, 8] = [placement[:size]].pack("Q<")
          end
          directory << raw
        end
        directory << "\0" while (directory.bytesize % sector_size).positive?
        directory_count = directory.bytesize / sector_size
        directory_count.times do |index|
          sectors << directory.byteslice(index * sector_size, sector_size)
          fat << (index == directory_count - 1 ? ENDOFCHAIN : sectors.length)
        end

        fat_sector_count = 1
        loop do
          needed = ((sectors.length + fat_sector_count) * 4.0 / sector_size).ceil
          break if needed == fat_sector_count

          fat_sector_count = needed
        end

        fat_start_indexes = fat_sector_count.times.map { sectors.length + it }
        fat_sector_count.times { fat << FATSECT }

        fat_table = fat.dup
        fat_table << FREESECT while (fat_table.length * 4) < fat_sector_count * sector_size
        fat_sector_count.times do |index|
          sectors << fat_table.pack("V*").byteslice(index * sector_size, sector_size)
        end

        header = SIGNATURE.dup
        header << ("\0" * 16)
        header << [0x003E, 0x0003, 0xFFFE, 9, 6].pack("vvvvv")
        header << ("\0" * 6)
        header << [0, fat_sector_count, directory_start, 0, 4096, mini_fat_start, mini_fat_count, ENDOFCHAIN, 0].pack("V9")
        difat = fat_start_indexes + Array.new(109 - fat_start_indexes.length, FREESECT)
        header << difat.pack("V*")
        header = header.ljust(512, "\0")

        header + sectors.join
      end
    end
  end
end
