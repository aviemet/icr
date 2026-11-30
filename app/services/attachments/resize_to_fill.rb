require "stringio"

module Attachments
  class ResizeToFill
    def self.call(upload, width:, height:)
      new(upload, width: width, height: height).call
    end

    def initialize(upload, width:, height:)
      @upload = upload
      @width = width
      @height = height
    end

    def call
      image = MiniMagick::Image.read(read_upload)
      image.combine_options do |command|
        command.resize "#{@width}x#{@height}^"
        command.gravity "Center"
        command.extent "#{@width}x#{@height}"
      end

      {
        io: StringIO.new(image.to_blob),
        filename: filename_for(image),
        content_type: image.mime_type.presence || content_type,
      }
    rescue MiniMagick::Error, Errno::ENOENT
      rewind_upload!
      {
        io: @upload,
        filename: original_filename,
        content_type: content_type,
      }
    end

    private

    def read_upload
      if @upload.respond_to?(:tempfile)
        File.binread(@upload.tempfile.path)
      elsif @upload.respond_to?(:read)
        data = @upload.read
        rewind_upload!
        data
      else
        @upload
      end
    end

    def rewind_upload!
      @upload.rewind if @upload.respond_to?(:rewind)
      @upload.tempfile.rewind if @upload.respond_to?(:tempfile) && @upload.tempfile.respond_to?(:rewind)
    end

    def original_filename
      if @upload.respond_to?(:original_filename)
        @upload.original_filename
      elsif @upload.respond_to?(:path)
        File.basename(@upload.path)
      else
        "logo.png"
      end
    end

    def content_type
      if @upload.respond_to?(:content_type)
        @upload.content_type
      else
        "image/png"
      end
    end

    def filename_for(image)
      extension = case image.mime_type
                  when "image/jpeg" then "jpg"
                  when "image/png" then "png"
                  else
                    File.extname(original_filename).delete_prefix(".").presence || "png"
                  end
      "#{File.basename(original_filename, '.*')}.#{extension}"
    end
  end
end
