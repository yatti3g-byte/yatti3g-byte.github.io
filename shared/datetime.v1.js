(function (root) {
  "use strict";

  var WEEKDAYS_JA = ["日", "月", "火", "水", "木", "金", "土"];

  function pad2(value) {
    return String(value).padStart(2, "0");
  }

  function validParts(year, month, day) {
    return typeof year === "number" && typeof month === "number" && typeof day === "number" &&
      isFinite(year) && isFinite(month) && isFinite(day) &&
      year >= 1 && month >= 1 && month <= 12 && day >= 1 && day <= 31;
  }

  function toLocalDateString(date) {
    try {
      if (!(date instanceof Date) || isNaN(date.getTime())) return "";
      return date.getFullYear() + "-" + pad2(date.getMonth() + 1) + "-" + pad2(date.getDate());
    } catch (e) {
      return "";
    }
  }

  function todayLocal() {
    try {
      return toLocalDateString(new Date());
    } catch (e) {
      return "";
    }
  }

  function parseLocalDate(value) {
    if (typeof value !== "string") return null;
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match) return null;
    var year = Number(match[1]);
    var month = Number(match[2]);
    var day = Number(match[3]);
    if (!validParts(year, month, day)) return null;
    try {
      var date = new Date(year, month - 1, day, 0, 0, 0, 0);
      if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
      return date;
    } catch (e) {
      return null;
    }
  }

  function parseHHMM(value) {
    if (typeof value !== "string") return null;
    var match = /^(\d{2}):(\d{2})$/.exec(value);
    if (!match) return null;
    var hour = Number(match[1]);
    var minute = Number(match[2]);
    if (hour < 0 || hour > 24 || minute < 0 || minute > 59 || (hour === 24 && minute !== 0)) return null;
    return hour * 60 + minute;
  }

  function formatHHMM(minutes) {
    if (typeof minutes !== "number" || !isFinite(minutes) || minutes < 0) return "";
    var whole = Math.floor(minutes);
    if (whole >= 1440) {
      whole = whole % 1440;
      return "翌" + pad2(Math.floor(whole / 60)) + ":" + pad2(whole % 60);
    }
    return pad2(Math.floor(whole / 60)) + ":" + pad2(whole % 60);
  }

  function addDays(value, n) {
    var date = parseLocalDate(value);
    if (!date || typeof n !== "number" || !isFinite(n) || Math.floor(n) !== n) return "";
    try {
      date.setDate(date.getDate() + n);
      return toLocalDateString(date);
    } catch (e) {
      return "";
    }
  }

  function daysBetween(fromValue, toValue) {
    var from = parseLocalDate(fromValue);
    var to = parseLocalDate(toValue);
    if (!from || !to) return null;
    try {
      var utcFrom = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
      var utcTo = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
      return Math.round((utcTo - utcFrom) / 86400000);
    } catch (e) {
      return null;
    }
  }

  function formatDateJa(value) {
    var date = parseLocalDate(value);
    if (!date) return "";
    try {
      return (date.getMonth() + 1) + "月" + date.getDate() + "日（" + WEEKDAYS_JA[date.getDay()] + "）";
    } catch (e) {
      return "";
    }
  }

  root.DTDateTime = {
    todayLocal: todayLocal,
    toLocalDateString: toLocalDateString,
    parseLocalDate: parseLocalDate,
    parseHHMM: parseHHMM,
    formatHHMM: formatHHMM,
    addDays: addDays,
    daysBetween: daysBetween,
    formatDateJa: formatDateJa
  };
})(typeof window !== "undefined" ? window : globalThis);
