{/_ Chat List _/}

<div className="flex-1 overflow-y-auto px-3">
<p className="text-xs uppercase tracking-widest text-[#777] px-2 mb-3">
Messages
</p>

        {chatList &&
          chatList.map((chat) => {
            const otherUser = chat.participants.find(
              (participant) => participant._id !== currentUser._id,
            );

            return (
              <button
                key={chat._id}
                onClick={() => onSelectChat(chat)}
                className={`cursor-pointer w-full p-3 mb-2 flex items-center gap-3 text-left rounded-xl border transition duration-200
                 ${
                   selectedChat?._id === chat._id
                     ? 'bg-[#303030] border-red-500/60'
                     : 'bg-transparent border-transparent hover:bg-[#292929] hover:border-[#444]'
                 }`}
              >
                {/* Avatar */}
                <div className="relative shrink-0">
                  <div className="w-12 h-12 rounded-full bg-[#383838] border border-[#555] flex items-center justify-center font-bold text-red-400 text-xl">
                    {otherUser.username[0].toUpperCase()}
                  </div>

                  {/* {chat.online && (
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-[#1e1e1e] rounded-full" />
                )} */}
                </div>

                {/* Chat Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center gap-2">
                    <h3 className="font-semibold text-gray-100 truncate text-sm">
                      {otherUser.username}
                    </h3>

                    {/* <span className="text-[10px] text-[#777] shrink-0">
                    {chat.time}
                  </span> */}
                  </div>

                  {/* <div className="flex justify-between items-center mt-1 gap-2">
                  <p className="text-xs text-[#999] truncate">
                    {chat.lastMessage}
                  </p>

                  {chat.unread > 0 && (
                    <span className="bg-red-500 text-white text-[10px] font-bold rounded-full min-w-5 h-5 px-1 flex items-center justify-center">
                      {chat.unread}
                    </span>
                  )}
                </div> */}
                </div>
              </button>
            );
          })}

        {chatList.length === 0 && (
          <p className="text-center text-sm text-[#777] mt-10">
            No conversations found.
          </p>
        )}
      </div>

{
"groupName" : "weiredos",
"participantIds" : [
{ "_id" : "6b0bc931b4dc340d1d59c628",
"username" : "jash"
},
{ "_id" : "6b094109b4a36ec9d9cfe77b",
"username" : "pankaj"
},
{ "_id" : "6b09a1227c72b52f14183024" ,
"username" : "pankaj_360"
}
]
}
