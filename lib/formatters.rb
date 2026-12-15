module Formatters
  module_function

  def date(value)
    return if value.blank?

    I18n.l(value.to_date)
  end

  def date_long(value)
    return if value.blank?

    I18n.l(value.to_date, format: :long)
  end

  def datetime_long(value)
    return if value.blank?

    I18n.l(value, format: :long)
  end

  def sir_date(value)
    return if value.blank?

    value.to_date.strftime("%m/%d/%Y")
  end

  def sir_date_text(value)
    return if value.blank?

    Date.parse(value.to_s).strftime("%m/%d/%Y")
  rescue Date::Error
    value.to_s
  end

  def sir_datetime_date(value)
    return if value.blank?

    value.in_time_zone.strftime("%m/%d/%Y")
  end

  def sir_time(value)
    return if value.blank?

    value.in_time_zone.strftime("%I:%M %p")
  end

  def clock(time)
    return if time.blank?

    time.in_time_zone.strftime("%-I:%M %p")
  end

  def day(time)
    return if time.blank?

    time.in_time_zone.strftime("%b %-d, %Y")
  end

  def hours(value)
    format("%.2f", value.to_f)
  end

  def address_one_line(address)
    return if address.blank?

    [address.address, address.address_2, address.city, address.region, address.postal].compact_blank.join(", ")
  end

  def address_line1(address)
    return if address.blank?

    [address.address, address.address_2.presence].compact_blank.join(", ")
  end

  def address_city_line(address)
    return if address.blank?

    [address.city, address.region, address.postal].compact_blank.join(", ")
  end

  def address_two_line(address)
    return if address.blank?

    [address_line1(address), address_city_line(address)].compact_blank.join("\n")
  end
end
